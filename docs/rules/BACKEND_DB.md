# Backend and database rules (Django modular monolith)
- Layers: view -> service -> model. No business logic in views or templates.
- Never change old endpoints used by the app; add new groups /api/v1/public and /api/v1/web.
- One person = one user row; accounts link by verified email.
- Numbers (limits, thresholds) live in admin-editable SiteConfig, not in code.

## Database
- Migrations are additive only. Back up (Neon) before any migration. Test on a non-production database first.
- ORM or parameterized queries only.
- Constraints in the database: unique (case-insensitive email), foreign keys, checks.
- transaction.atomic + select_for_update where two people can take the same slot.
- Index fields used in filters. Avoid N+1 (select_related / prefetch_related). Paginate every list.
- Store time in UTC, show Asia/Dhaka.
- Encrypt health snapshots; collect the minimum.

## Reliability (free tier: Render, Neon)
- Expect cold starts and limits: timeout, limited retry with backoff, clear error state.
- Writes that may be retried must be idempotent.
- No polling in tight loops. Cache public read data.
- Health check endpoint; log failures; keep previous release for rollback.
