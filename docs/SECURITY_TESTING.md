# Security testing (local or staging copy only, never the live site)
Per feature: secret scan; npm audit / pip-audit; static scan (Semgrep, Bandit); permission tests (anonymous, other user, owner, admin); input validation; rate limit.
Before release: OWASP ZAP scan; bot and rate-limit attack test; headers/HTTPS check; DEBUG off; backup restore and rollback drill.
Report each as pass/fail with output. Installing a tool needs approval.
