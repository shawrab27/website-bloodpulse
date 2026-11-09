# Security Verification Matrix & Threat Model — BloodPulse Website

## 1. Threat Model & Baseline
The BloodPulse marketing website is a purely static client application (`dist/index.html`, `dist/assets/`). It hosts zero server runtimes, databases, or user auth systems (`docs/TRD.md`).

---

## 2. 27-Point Security Control Matrix
All checks must be automated and audited by Track E via `npm run test:security` (`package.json` TODO_CONFIRM). Controls marked `N-A` enforce architectural absence proofs.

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
| **27** | Test + report | YES | Proof method: execute Track E security test suite (`npm run test:security` TODO_CONFIRM) and verify output report | NOT_RUN |

---

## 3. Automation Protocol (Track E)
Automated verification tests are built and maintained by Track E via `npm run test:security` (`package.json` TODO_CONFIRM). No status in this matrix may transition to verified without executing programmatic proof scripts.
