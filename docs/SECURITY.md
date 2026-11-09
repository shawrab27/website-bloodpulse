# Security Architecture & Operations — BloodPulse Website

## 1. Threat Model for Static Storytelling Site
The BloodPulse marketing site is 100% static client-side code (`dist/index.html`, `dist/assets/`, HTML, CSS, JS, SVG, WebP). It possesses **no server-side runtime, no API endpoints, no database connections, and handles zero user credentials or financial transactions** (`docs/TRD.md`).

### Assets to Protect
1. **Domain & Brand Integrity**: Preventing DNS hijacking, defacement, or unauthorized modifications that erode public trust in Bangladesh's emergency blood network.
2. **Visitor Privacy**: Protecting visitors from tracking, eavesdropping, or man-in-the-middle (MitM) content injection.
3. **App Store Referrals**: Ensuring app store links remain untampered and point strictly to verified official releases.

---

## 2. Secrets & Repository Hygiene
- **Zero Secrets Policy**: No API keys, server passwords, SSH keys, or environment credentials are ever committed to this repository.
- **Git Guardian Auditing**: Pre-commit hooks reject any files matching `.env`, `id_rsa`, or high-entropy credentials.
- **No Private Data**: No personally identifiable information (PII) of real blood donors or patients is stored in markup or assets. All mock records depicted in UI screenshots are anonymized test fixtures.

---

## 3. Web & Transport Security

### 3.1 HTTPS & Strict Transport Security (HSTS)
- All traffic is forced to HTTPS over TLS 1.3 (with TLS 1.2 fallback).
- HSTS enabled with `preload` and a 1-year max-age.

### 3.2 Nginx Security Headers Configuration
The following block must be included in the Nginx server block (`docs/DEPLOYMENT.md`):

```nginx
# Security Headers Configuration
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=(), usb=()" always;

# Strict Content Security Policy (Zero inline scripts, self-hosted assets only)
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';" always;

# Strict Transport Security (HSTS)
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
```

### 3.3 External Outbound Links
All outbound links to Google Play, Apple App Store, and the BloodPulse Web App must include `target="_blank"` and `rel="noopener noreferrer"` (`docs/INTEGRATION.md`). This protects visitors against `window.opener` exploitation and tabnabbing attacks.

---

## 4. Dependency Governance
- **Lockfile Enforcement**: All CI and server builds must use `npm ci` rather than `npm install` to enforce exact checksum resolution from `package-lock.json`.
- **Automated Vulnerability Scans**: Run `npm audit` on every PR; any High or Critical vulnerability halts merging.
- **No Foreign CDNs**: All libraries (GSAP, Lenis) are bundled and served from the first-party origin. If an external CDN is ever evaluated, Subresource Integrity (`integrity="sha384-..."`) is mandatory.
- **Tracker Prohibition**: No unvetted third-party analytics (Google Analytics, Meta Pixel, tracking pixels) may be added without explicit consent and privacy policy alignment.

---

## 7. Product Claims Accuracy Policy
As an emergency healthcare platform, **trust is vital**.
- The marketing website must accurately reflect actual features present in the current production Flutter mobile application.
- The website must **never** claim unreleased features (e.g., automated drone delivery, commercial blood sales, blood test lab claims) unless verified and functional in the Flutter backend.
- Mark all experimental or roadmap features in documentation as **TBD** or `TODO_CONFIRM`. Product claims and statistics (e.g. response metrics, hospital numbers) require backend owner verification `TODO_CONFIRM` (Who: Product Owner / Backend Team; Blocks: public marketing metrics on landing page).

---

## 6. 27-Point Security Control Matrix
All checks must be automated and audited by Track E via `npm run test:security` (PLANNED, owner: Track E, commit `0f45a2a` on branch `track-e-qa-security`, not merged). Controls marked `N-A` enforce architectural absence proofs.

| ID | check | applies | proof method | status |
| :--- | :--- | :---: | :--- | :---: |
| **01** | Authentication | N-A | Absence-proof: grep codebase for login forms, auth routes, session tokens; assert 0 endpoints | NOT_RUN |
| **02** | Hide API keys | YES | Proof method: scan dist/ and src/ for API key patterns; assert zero leaked secrets | NOT_RUN |
| **03** | Lock the database | N-A | Absence-proof: grep codebase for DB drivers (pg, mysql, mongo, firestore); assert 0 connections | NOT_RUN |
| **04** | Enforce HTTPS | YES | Proof method: verify Nginx TLS config and HSTS header with max-age >= 31536000 | NOT_RUN |
| **05** | Hash passwords | N-A | Absence-proof: grep for password storage, bcrypt, argon2; assert 0 password handlers | NOT_RUN |
| **06** | Server-side validation | N-A | Absence-proof: grep for server form handlers or POST endpoints; assert 0 endpoints | NOT_RUN |
| **07** | Block XSS | YES | Proof method: verify strict CSP script-src 'self' and absence of unescaped innerHTML sinks | NOT_RUN |
| **08** | Log suspicious activity | YES | Proof method: verify Nginx access/error logging and fail2ban configuration in deploy/ | NOT_RUN |
| **09** | Lock admin routes | N-A | Absence-proof: grep routes and dist/ for /admin, /dashboard, or panel paths; assert 0 admin routes | NOT_RUN |
| **10** | Parameterized queries | N-A | Absence-proof: grep for SQL keywords and ORM/query builders; assert 0 SQL queries | NOT_RUN |
| **11** | Env variables | YES | Proof method: verify `.gitignore` excludes `.env*`; assert no committed secret env files | NOT_RUN |
| **12** | Rate limiting | YES | Proof method: verify Nginx `limit_req_zone` rate limiting directives in deploy/nginx.conf | NOT_RUN |
| **13** | Restrict CORS | YES | Proof method: verify absence of wildcard `Access-Control-Allow-Origin: *` in Nginx headers | NOT_RUN |
| **14** | Security headers | YES | Proof method: curl / verify CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, HSTS, Referrer-Policy | NOT_RUN |
| **15** | Secure cookies | N-A | Absence-proof: grep for `Set-Cookie` or `document.cookie`; assert 0 cookies set | NOT_RUN |
| **16** | CSRF protection | N-A | Absence-proof: assert 0 state-changing HTTP requests / session cookies exist | NOT_RUN |
| **17** | Expiring reset links | N-A | Absence-proof: grep for password reset flows or token generators; assert 0 reset mechanisms | NOT_RUN |
| **18** | Upload limits | N-A | Absence-proof: grep for `<input type="file">` or multipart handlers; assert 0 uploads | NOT_RUN |
| **19** | Verify prices | N-A | Absence-proof: grep for payment gateways (stripe, sslcommerz) or checkout code; assert 0 ecommerce | NOT_RUN |
| **20** | Debug mode off | YES | Proof method: assert production build excludes dev flags (`?debug=1`, `window.__qa` stripped, no sourcemaps) | NOT_RUN |
| **21** | Update dependencies | YES | Proof method: run `npm audit` and `npm outdated` to verify no critical known CVEs | NOT_RUN |
| **22** | Remove unused packages | YES | Proof method: run `depcheck` or analyze imports against package.json dependencies | NOT_RUN |
| **23** | Exposed files | YES | Proof method: check web root for exposed `.git`, `.env`, backup files (`.bak`, `.swp`), sourcemaps | NOT_RUN |
| **24** | Scan Git history | YES | Proof method: run `gitleaks` or git log search for tokens/passwords across all commits | NOT_RUN |
| **25** | Revoke leaked keys | YES | Proof method: automated git secrets scan across commit log history | NOT_RUN |
| **26** | Full security review | YES | Proof method: static architecture threat model review against static site baseline (`docs/SECURITY.md`) | NOT_RUN |
| **27** | Test + report | YES | Proof method: execute Track E security test suite (`npm run test:security` PLANNED, owner: Track E, commit `0f45a2a` on branch `track-e-qa-security`, not merged) and verify output report | NOT_RUN |

---

## 8. Automation Protocol (Track E)
Automated verification tests are built and maintained by Track E via `npm run test:security` (PLANNED, owner: Track E, commit `0f45a2a` on branch `track-e-qa-security`, not merged). No status in this matrix may transition to verified without executing programmatic proof scripts.
