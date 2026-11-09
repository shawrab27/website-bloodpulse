#!/usr/bin/env bash
# ==============================================================================
# BloodPulse Server Deployment Script
#
# Usage:
#   ./deploy.sh <release-archive.tar.gz> [checksum-file.sha256]
#
# Environment Overrides (optional):
#   SITE_ROOT   : Base deployment root (default: /var/www/bloodpulse) # TODO_CONFIRM
#   DOMAIN      : Production domain for health check (default: 127.0.0.1) # TODO_DOMAIN
#   HEALTH_URL  : Full health check endpoint (default: http://127.0.0.1/)
#   KEEP_COUNT  : Number of release directories to retain (default: 5)
# ==============================================================================
set -euo pipefail

SITE_ROOT="${SITE_ROOT:-/var/www/bloodpulse}" # TODO_CONFIRM: verify path on target host
RELEASES_DIR="${SITE_ROOT}/releases"
CURRENT_SYMLINK="${SITE_ROOT}/current"
KEEP_COUNT="${KEEP_COUNT:-5}"
DOMAIN="${DOMAIN:-127.0.0.1}" # TODO_DOMAIN: update to actual domain/subdomain
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/}"

# Ensure required argument
if [[ $# -lt 1 ]]; then
  echo "[-] ERROR: Missing release archive argument."
  echo "    Usage: $0 <release-archive.tar.gz> [checksum-file.sha256]"
  exit 1
fi

ARCHIVE_PATH="$1"
CHECKSUM_PATH="${2:-${ARCHIVE_PATH}.sha256}"

echo "=========================================================="
echo " Starting BloodPulse Deployment"
echo " Time: $(date -u '+%Y-%m-%d %H:%M:%SZ')"
echo " Archive:  ${ARCHIVE_PATH}"
echo " Checksum: ${CHECKSUM_PATH}"
echo " Root:     ${SITE_ROOT}"
echo "=========================================================="

# 1. Validate files exist
if [[ ! -f "${ARCHIVE_PATH}" ]]; then
  echo "[-] ERROR: Archive file does not exist: ${ARCHIVE_PATH}"
  exit 1
fi

if [[ ! -f "${CHECKSUM_PATH}" ]]; then
  echo "[-] ERROR: Checksum file does not exist: ${CHECKSUM_PATH}"
  exit 1
fi

# 2. Verify SHA256 Checksum
echo "[*] Step 1/6: Verifying SHA256 checksum..."
ARCHIVE_DIR="$(cd "$(dirname "${ARCHIVE_PATH}")" && pwd)"
ARCHIVE_BASE="$(basename "${ARCHIVE_PATH}")"

(
  cd "${ARCHIVE_DIR}"
  if grep -q "${ARCHIVE_BASE}" "${CHECKSUM_PATH}"; then
    sha256sum -c "${CHECKSUM_PATH}"
  else
    EXPECTED_HASH="$(awk '{print $1}' "${CHECKSUM_PATH}")"
    ACTUAL_HASH="$(sha256sum "${ARCHIVE_BASE}" | awk '{print $1}')"
    if [[ "${EXPECTED_HASH}" != "${ACTUAL_HASH}" ]]; then
      echo "[-] Checksum mismatch! Expected ${EXPECTED_HASH}, got ${ACTUAL_HASH}"
      exit 1
    fi
    echo "${ARCHIVE_BASE}: OK"
  fi
)
echo "[+] Checksum verification passed."

# 3. Create Release Directory
TIMESTAMP="$(date -u '+%Y%m%d%H%M%S')"
NEW_RELEASE_DIR="${RELEASES_DIR}/${TIMESTAMP}"
mkdir -p "${NEW_RELEASE_DIR}"

# 4. Extract Archive
echo "[*] Step 2/6: Extracting release to ${NEW_RELEASE_DIR}..."
tar -xzf "${ARCHIVE_PATH}" -C "${NEW_RELEASE_DIR}"

# Fix file permissions (readable by nginx www-data)
chmod -R u=rwX,go=rX "${NEW_RELEASE_DIR}"

# Store previous release target for automated rollback if needed
PREVIOUS_RELEASE=""
if [[ -L "${CURRENT_SYMLINK}" ]]; then
  PREVIOUS_RELEASE="$(readlink -f "${CURRENT_SYMLINK}" || true)"
fi

# Automated rollback handler on error
cleanup_on_failure() {
  local exit_code=$?
  echo "[-] DEPLOYMENT FAILED with exit code ${exit_code}!"
  if [[ -n "${PREVIOUS_RELEASE}" && -d "${PREVIOUS_RELEASE}" ]]; then
    echo "[!] Attempting automatic rollback to previous release: ${PREVIOUS_RELEASE}..."
    ln -sfn "${PREVIOUS_RELEASE}" "${SITE_ROOT}/current_tmp"
    mv -Tf "${SITE_ROOT}/current_tmp" "${CURRENT_SYMLINK}"
    nginx -t && (systemctl reload nginx 2>/dev/null || nginx -s reload) || true
    echo "[!] Restored previous release symlink."
  fi
  echo "[-] Removed failed release directory: ${NEW_RELEASE_DIR}"
  rm -rf "${NEW_RELEASE_DIR}"
  exit "${exit_code}"
}
trap cleanup_on_failure ERR

# 5. Verify Nginx Configuration
echo "[*] Step 3/6: Testing Nginx configuration..."
nginx -t

# 6. Atomic Symlink Switch
echo "[*] Step 4/6: Atomically switching current symlink..."
ln -sfn "${NEW_RELEASE_DIR}" "${SITE_ROOT}/current_tmp"
mv -Tf "${SITE_ROOT}/current_tmp" "${CURRENT_SYMLINK}"
echo "[+] Symlink switched: ${CURRENT_SYMLINK} -> ${NEW_RELEASE_DIR}"

# 7. Reload Nginx
echo "[*] Step 5/6: Reloading Nginx service..."
if command -v systemctl >/dev/null 2>&1; then
  systemctl reload nginx
else
  nginx -s reload
fi
echo "[+] Nginx reloaded successfully."

# 8. Post-deploy Health Check
echo "[*] Step 6/6: Running health check..."
# Send Host header so shared VPS serves BloodPulse vhost
HEALTH_RESPONSE="$(curl -fsS --max-time 10 -H "Host: ${DOMAIN}" "${HEALTH_URL}")"

# Assert marker in body
if echo "${HEALTH_RESPONSE}" | grep -q "BloodPulse"; then
  echo "[+] Health check PASSED: 'BloodPulse' title marker confirmed on ${HEALTH_URL}"
else
  echo "[-] ERROR: Health check failed! 'BloodPulse' marker missing from response."
  exit 1
fi

# Disable error trap once health check succeeds
trap - ERR

# 9. Release Retention: Prune older releases, keeping newest $KEEP_COUNT
echo "[*] Pruning old releases (keeping last ${KEEP_COUNT})..."
if [[ -d "${RELEASES_DIR}" ]]; then
  # List release directories sorted by name/timestamp oldest first
  OLD_RELEASES="$(find "${RELEASES_DIR}" -mindepth 1 -maxdepth 1 -type d | sort | head -n -"${KEEP_COUNT}" || true)"
  if [[ -n "${OLD_RELEASES}" ]]; then
    while IFS= read -r old_dir; do
      if [[ -d "${old_dir}" && "${old_dir}" != "${NEW_RELEASE_DIR}" ]]; then
        echo "    Removing stale release: ${old_dir}"
        rm -rf "${old_dir}"
      fi
    done <<< "${OLD_RELEASES}"
  fi
fi

echo "=========================================================="
echo " [SUCCESS] BloodPulse Release ${TIMESTAMP} is LIVE"
echo "=========================================================="
