#!/usr/bin/env bash
# ==============================================================================
# BloodPulse Server Rollback Script
#
# Usage:
#   ./rollback.sh [target-timestamp-or-release-dir]
#
# If no argument is provided, automatically rolls back to the release immediately
# preceding the active release in SITE_ROOT/releases.
#
# Environment Overrides (optional):
#   SITE_ROOT   : Base deployment root (default: /var/www/bloodpulse) # TODO_CONFIRM
#   DOMAIN      : Production domain for health check (default: 127.0.0.1) # TODO_DOMAIN
#   HEALTH_URL  : Full health check endpoint (default: http://127.0.0.1/)
# ==============================================================================
set -euo pipefail

SITE_ROOT="${SITE_ROOT:-/var/www/bloodpulse}" # TODO_CONFIRM: verify path on target host
RELEASES_DIR="${SITE_ROOT}/releases"
CURRENT_SYMLINK="${SITE_ROOT}/current"
DOMAIN="${DOMAIN:-127.0.0.1}" # TODO_DOMAIN: update to actual domain/subdomain
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1/}"

echo "=========================================================="
echo " Starting BloodPulse Rollback"
echo " Time: $(date -u '+%Y-%m-%d %H:%M:%SZ')"
echo " Root: ${SITE_ROOT}"
echo "=========================================================="

if [[ ! -d "${RELEASES_DIR}" ]]; then
  echo "[-] ERROR: Releases directory does not exist: ${RELEASES_DIR}"
  exit 1
fi

ACTIVE_RELEASE=""
if [[ -L "${CURRENT_SYMLINK}" ]]; then
  ACTIVE_RELEASE="$(readlink -f "${CURRENT_SYMLINK}" || true)"
fi
echo "[*] Currently active release: ${ACTIVE_RELEASE:-None}"

# Determine target rollback release
TARGET_RELEASE=""
if [[ $# -ge 1 && -n "$1" ]]; then
  # User specified target directory or timestamp
  if [[ -d "$1" ]]; then
    TARGET_RELEASE="$(cd "$1" && pwd)"
  elif [[ -d "${RELEASES_DIR}/$1" ]]; then
    TARGET_RELEASE="${RELEASES_DIR}/$1"
  else
    echo "[-] ERROR: Specified release target does not exist: $1"
    exit 1
  fi
else
  # Auto-detect: find directory immediately preceding current active release
  ALL_RELEASES=($(find "${RELEASES_DIR}" -mindepth 1 -maxdepth 1 -type d | sort))
  TOTAL="${#ALL_RELEASES[@]}"

  if [[ "${TOTAL}" -lt 2 ]]; then
    echo "[-] ERROR: Fewer than 2 releases available in ${RELEASES_DIR}. Cannot roll back."
    exit 1
  fi

  # Find active index
  ACTIVE_INDEX=-1
  for i in "${!ALL_RELEASES[@]}"; do
    if [[ "${ALL_RELEASES[$i]}" == "${ACTIVE_RELEASE}" ]]; then
      ACTIVE_INDEX=$i
      break
    fi
  done

  if [[ "${ACTIVE_INDEX}" -gt 0 ]]; then
    TARGET_RELEASE="${ALL_RELEASES[$((ACTIVE_INDEX - 1))]}"
  else
    # Fallback to second-newest release
    TARGET_RELEASE="${ALL_RELEASES[$((TOTAL - 2))]}"
  fi
fi

if [[ -z "${TARGET_RELEASE}" || ! -d "${TARGET_RELEASE}" ]]; then
  echo "[-] ERROR: Could not determine a valid rollback target release."
  exit 1
fi

echo "[*] Target rollback release: ${TARGET_RELEASE}"

# 1. Test Nginx Configuration
echo "[*] Step 1/4: Testing Nginx configuration..."
nginx -t

# 2. Switch Symlink Atomically
echo "[*] Step 2/4: Atomically switching symlink to ${TARGET_RELEASE}..."
ln -sfn "${TARGET_RELEASE}" "${SITE_ROOT}/current_tmp"
mv -Tf "${SITE_ROOT}/current_tmp" "${CURRENT_SYMLINK}"
echo "[+] Symlink switched: ${CURRENT_SYMLINK} -> ${TARGET_RELEASE}"

# 3. Reload Nginx
echo "[*] Step 3/4: Reloading Nginx service..."
if command -v systemctl >/dev/null 2>&1; then
  systemctl reload nginx
else
  nginx -s reload
fi
echo "[+] Nginx reloaded successfully."

# 4. Run Health Check
echo "[*] Step 4/4: Running health check..."
HEALTH_RESPONSE="$(curl -fsS --max-time 10 -H "Host: ${DOMAIN}" "${HEALTH_URL}")"

if echo "${HEALTH_RESPONSE}" | grep -q "BloodPulse"; then
  echo "[+] Health check PASSED: 'BloodPulse' confirmed on ${HEALTH_URL}"
else
  echo "[-] ERROR: Health check failed! Rollback response did not contain expected content."
  exit 1
fi

echo "=========================================================="
echo " [SUCCESS] Rollback to $(basename "${TARGET_RELEASE}") completed successfully."
echo "=========================================================="
