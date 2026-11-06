# BloodPulse Deployment & Operations Runbook

This guide details the end-to-end procedure for deploying, updating, and rolling back the BloodPulse static website on an Ubuntu/Debian Linux VPS running Nginx alongside existing applications (e.g. Porjotok+).

---

## 1. Architecture & Overview

BloodPulse is compiled into static production assets (`HTML`, `JS`, `CSS`, `WebP`, `SVG`) using Vite. 
On the server:
- Nginx serves the pre-compiled files from `/var/www/bloodpulse/current` (a symlink pointing to `/var/www/bloodpulse/releases/<timestamp>`).
- Client-side navigation falls back to `index.html`.
- Asset files under `/assets/` carry unique content hashes and are cached immutably for 1 year.
- `index.html` is served with `Cache-Control: no-cache` to ensure instant cache invalidation upon new releases.
- Automated health checks and zero-downtime atomic symlink switching prevent broken deployments.

---

## 2. Server Directory Structure

The server layout under `__SITE_ROOT__` (default `/var/www/bloodpulse`) is structured as follows:

```text
/var/www/bloodpulse/
├── releases/
│   ├── 20261106120000/       # Release artifact N-1
│   └── 20261106143000/       # Active release N
├── current -> releases/20261106143000   # Atomic symlink
└── deploy.sh                 # Deployment script executed on host
```

---

## 3. Prerequisites on the VPS

Ensure the following system tools are installed on your Linux VPS:

```bash
# Update package list and install baseline packages
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx tar curl ufw
```

Create the application directory tree and grant ownership to the deployment user:

```bash
# Replace __VPS_USER__ with your deployment user (e.g. ubuntu, deploy)
sudo mkdir -p /var/www/bloodpulse/releases
sudo chown -R __VPS_USER__:www-data /var/www/bloodpulse
sudo chmod -R 775 /var/www/bloodpulse
```

---

## 4. DNS Configuration

Configure the following DNS records at your domain registrar/DNS provider:

| Record Type | Host / Name | Target / Value | TTL | Note |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `@` (or subdomain) | `YOUR_VPS_IPV4` | 300 / Auto | Points root domain to VPS |
| **AAAA** | `@` (optional) | `YOUR_VPS_IPV6` | 300 / Auto | If your VPS has IPv6 |
| **CNAME** | `www` | `__DOMAIN__` | 300 / Auto | Optional if serving www |

Verify propagation before requesting TLS certificates:

```bash
dig +short A __DOMAIN__
```

---

## 5. Firewall Basics (UFW)

Ensure SSH, HTTP, and HTTPS traffic are permitted through the firewall:

```bash
# Allow SSH first to prevent lockout
sudo ufw allow OpenSSH

# Allow Nginx web traffic
sudo ufw allow 'Nginx Full'

# Enable firewall (if not already enabled)
sudo ufw enable

# Check firewall status
sudo ufw status verbose
```

---

## 6. Nginx Server Block Setup (Shared VPS Coexistence)

The server block is isolated in its own file to ensure no interference with Porjotok+ or other applications hosted on the same machine.

1. Copy `deploy/nginx/bloodpulse.conf` to the VPS:
   ```bash
   sudo cp deploy/nginx/bloodpulse.conf /etc/nginx/sites-available/bloodpulse.conf
   ```
2. Replace placeholders (`__DOMAIN__` and `__SITE_ROOT__`):
   ```bash
   sudo sed -i 's/__DOMAIN__/your-actual-domain.com/g' /etc/nginx/sites-available/bloodpulse.conf
   sudo sed -i 's|__SITE_ROOT__|/var/www/bloodpulse|g' /etc/nginx/sites-available/bloodpulse.conf
   ```
3. Enable the site by creating a symlink in `sites-enabled`:
   ```bash
   sudo ln -s /etc/nginx/sites-available/bloodpulse.conf /etc/nginx/sites-enabled/
   ```
4. Verify Nginx configuration syntax:
   ```bash
   sudo nginx -t
   ```
5. Reload Nginx:
   ```bash
   sudo systemctl reload nginx
   ```

---

## 7. TLS Certificate Issuance (Certbot)

Once DNS has propagated and Port 80 is live, issue an SSL certificate:

```bash
# Automatic Nginx plugin configuration
sudo certbot --nginx -d __DOMAIN__ -d www.__DOMAIN__

# Or webroot mode if preferred:
# sudo certbot certonly --webroot -w /var/www/bloodpulse/current -d __DOMAIN__ -d www.__DOMAIN__
```

Verify automated certificate renewal:

```bash
sudo certbot renew --dry-run
```

*Note: Once HTTPS is verified and functional, you may optionally uncomment the `Strict-Transport-Security` (HSTS) header in `/etc/nginx/sites-available/bloodpulse.conf` and reload Nginx.*

---

## 8. First Deployment Walkthrough

### Step 1: Build & Pack on Local Machine / CI
In your local repository worktree:

```bash
# 1. Compile production bundle
npm run build

# 2. Package release archive, run verification scan, and compute SHA-256
node tools/deploy/pack-release.mjs
```

This creates:
- `release-<timestamp>.tar.gz`
- `release-<timestamp>.tar.gz.sha256`
- `dist-manifest.json`

### Step 2: Upload Artifacts to VPS
```bash
# Copy release archive, checksum, and deploy scripts
scp release-*.tar.gz release-*.tar.gz.sha256 deploy/server/*.sh __VPS_USER__@__DOMAIN__:/var/www/bloodpulse/
```

### Step 3: Execute Deployment on VPS
SSH into the server and run:

```bash
ssh __VPS_USER__@__DOMAIN__
cd /var/www/bloodpulse
chmod +x deploy.sh rollback.sh

# Deploy release
./deploy.sh release-20261106143000.tar.gz release-20261106143000.tar.gz.sha256
```

The script will:
1. Verify SHA-256 checksum integrity.
2. Extract the archive into `/var/www/bloodpulse/releases/<timestamp>`.
3. Test Nginx syntax (`nginx -t`).
4. Atomically update the `/var/www/bloodpulse/current` symlink.
5. Reload Nginx (`systemctl reload nginx`).
6. Perform an HTTP health check asserting 200 OK and presence of the `BloodPulse` marker.
7. Automatically roll back if any step fails.
8. Prune older releases, keeping the 5 most recent versions.

---

## 9. Routine Updates

Subsequent releases follow the exact same process:
1. Local: `npm run build && node tools/deploy/pack-release.mjs`.
2. Transfer: `scp release-<new>.tar.gz* __VPS_USER__@__DOMAIN__:/var/www/bloodpulse/`.
3. Server: `./deploy.sh release-<new>.tar.gz`.

---

## 10. Rollback Procedure

### Automatic Rollback
If a deployment fails during `deploy.sh` (e.g. corrupted files, Nginx test failure, or health check failure), the script traps the error, restores the previous release symlink, reloads Nginx, and exits with an error.

### Manual Rollback
If an issue is detected in production after deployment:

```bash
cd /var/www/bloodpulse

# Roll back to the immediately preceding release:
./rollback.sh

# Or roll back to a specific timestamp directory:
./rollback.sh 20261106120000
```

---

## 11. Pre-Launch Checklist

Before flipping public DNS to the new website, verify every item below:
- [ ] **Release Quality Gate**: `npm run check:release` passes cleanly with zero errors.
- [ ] **Forbidden Content Clean**: `tools/deploy/pack-release.mjs` scan passes with 0 occurrences of placeholder text, design draft references, or `.map` source maps.
- [ ] **Real App Screenshots**: Phone screen graphics contain finalized product screenshots (no mockup relics or temporary assets).
- [ ] **Map Attribution Verified**: Geographic dataset attribution for geoBoundaries ADM0 and BBS ADM2 is documented in `docs/ATTRIBUTION.md`.
- [ ] **Security Headers Check**: `curl -I https://__DOMAIN__/` confirms presence of `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Content-Security-Policy-Report-Only`.
- [ ] **Lighthouse Sanity Audit**: Run Chrome DevTools Lighthouse audit verifying Performance ($\ge 90$), Accessibility ($\ge 95$), and Best Practices ($\ge 95$).
- [ ] **Coexistence Check**: Confirm Porjotok+ and other co-hosted apps remain fully accessible on their respective domains.

---

## 12. Questions for the Tech Lead

Before executing the first live VPS provisioning, please clarify the following architectural questions:

1. **Domain Assignment**: Will BloodPulse be hosted on its own apex domain (e.g., `bloodpulse.org` / `bloodpulse.com.bd`) or a subdomain (e.g., `bloodpulse.porjotok.com`)?
2. **VPS Operating System & Architecture**: What Linux distribution and version is running on the VPS (e.g., Ubuntu 22.04 LTS x86_64, Debian 12, etc.)?
3. **Porjotok+ Coexistence Stack**: How is Porjotok+ served (e.g., Node/PM2 on reverse-proxy port 3000, Python/Gunicorn unix socket, PHP-FPM, or Docker)? Does Porjotok+'s Nginx configuration define a `default_server`?
4. **TLS / Certbot Shared Configuration**: Is Certbot already active with auto-renewal timers on the VPS? Are certificates issued via the `python3-certbot-nginx` plugin, or DNS-01 challenges (e.g. Cloudflare)?
