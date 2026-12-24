# Database Specification — BloodPulse Website

## 1. Release 1 Architecture & Data Rules
Per [DATA_AND_API.md](file:///docs/DATA_AND_API.md), the website and the mobile/web app share the **same Django backend and Neon PostgreSQL database**.
- **No Direct DB Access**: The browser talks **only to public Django API endpoints** — never directly to the Neon database, and bundles no database client SDKs.
- **Release 1 Scope**: No website sign-in and no blood request submission. `Be a donor` and `Request` actions open the web app (`https://bloodpulse-283dc.web.app/`) or app install.
- **Donor Search Consent**: Shows **only** donors who opted in (`is_searchable`). Consent is asked at registration in the app/web app and is unchecked by default.
- **Public Donor Fields Only**: `name`, `photo`, `blood group`, `district`, `tier`, `active`/`passive` (`active` = can donate now; `passive` = opted in but not eligible now). Never expose phone, email, or exact location.
- **Real Counts Only**: District map and club counts are computed from real database records; otherwise `0`. No fake data may be shipped in release.
- **Static Assets**: Story and UI previews use bundled static WebP screenshots (`src/config/screens.js`).

## 2. Release 2 Scope
- Login, profile, XP, story posting, pledge persistence: TBD.

## 3. References
- [DATA_AND_API.md](file:///docs/DATA_AND_API.md)
- [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md)
- [SECURITY.md](file:///docs/SECURITY.md)
