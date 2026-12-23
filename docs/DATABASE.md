# Database Specification — BloodPulse Website

## 1. Release 1 Status
The Release 1 marketing website maintains **no database connections, bundles no database client SDKs, and executes zero queries** (`package.json`, `docs/DECISIONS.md`).
- **No Fake Data**: No fake data may be shipped in release.
- **Static Assets**: UI previews use bundled static WebP screenshots (`src/config/screens.js`).

## 2. Release 2 Scope
- Login, profile, XP, story posting, pledge persistence: TBD.

## 3. References
- [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md)
- [SECURITY.md](file:///docs/SECURITY.md)
