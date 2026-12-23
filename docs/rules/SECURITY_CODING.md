# Security rules for coding
Deploy headers and hosting details are in docs/SECURITY.md and deploy/. Never loosen the CSP to make code work; report it.

## Secrets
- No key, token or password in code, frontend bundle, logs, screenshots or Git. Anything in a VITE_ variable is PUBLIC.
- .env is ignored; keep .env.example with empty values. Gemini key stays on the server.
- A leaked key is revoked and replaced, not just deleted. Scan Git history before going public.

## Frontend
- No innerHTML with user, URL or API data; use textContent. No eval / new Function.
- Sanitize uploaded SVG or do not accept SVG. Validate URL params.
- External links: rel="noopener noreferrer".
- Poster and Family shield photos stay on the device.
- Never store tokens in localStorage.
- Geolocation only on user action, never stored silently.

## Server (every endpoint)
- Validate type, length and range on the server. Client checks are only for comfort.
- Deny by default. Check object ownership (no IDOR). Admin routes need admin role + 2FA.
- Public responses never include phone, email, exact location or medical data.
- Public IDs are random tokens, not integers. Search needs a filter and small pages.
- Rate limit search, OTP, request, report, AI and login, per IP and per account.
- Bot check (Turnstile) on public write actions, verified on the server.
- OTP: hashed, short expiry, attempt limit, resend cooldown. Passwords hashed by Django.
- CSRF protection; cookies HttpOnly, Secure, SameSite; CORS allow-list (never *).
- Uploads: size and type limit, verify real content, rename, store outside code.

## Deploy
- HTTPS only, HSTS. Headers: Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, frame-ancestors, Permissions-Policy.
- DEBUG off, no stack traces to users, no source maps or .env/.git/backup files served.
- Database not open to the internet; least-privilege DB user.

## Dependencies and logs
- npm audit / pip-audit before release; remove unused packages; keep lock files.
- Log auth and admin actions; never log passwords, OTPs, tokens or phone numbers.

## Before public launch
Delete test accounts with weak passwords, rotate the database password, confirm OTP is on.
