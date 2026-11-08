# Database Specification — BloodPulse Website

## 1. Architectural Status: N/A by Design
The BloodPulse marketing website maintains **no database connections, bundles no database client SDKs, and executes zero queries** (`docs/TRD.md#section-1`, `docs/SECURITY.md#section-1`).

---

## 2. Exact Architectural Boundary
- **Static Artifacts**: The web client serves strictly pre-compiled static assets (`dist/index.html`, `dist/assets/` via `package.json`).
- **No Database Drivers**: The codebase contains zero relational (e.g. PostgreSQL, MySQL), document (e.g. MongoDB), or cloud database (e.g. Firebase Firestore) dependencies (`package.json`).
- **UI Screen Data**: All donor lists, health metrics, and emergency requests depicted inside the smartphone chassis are pre-rendered static WebP screenshots captured from the Flutter application (`src/assets/screens/`, `src/config/screens.js`, commit `7b0ee69`).
- **No In-Browser Persistence**: No visitor data, telemetry, or form submissions are written to local or remote databases (`src/main.js`).

---

## 3. What Would Change It
A database would only become necessary if this marketing site were re-architected to handle direct transactional features, including:
1. Native user or donor registration directly on the website without app redirection.
2. Direct creation and storage of real-time emergency blood requests in browser.
3. Live persistent chat or community club management in the web page.

Per the Product Requirements Document (`docs/PRD.md#section-5`), all such transactional capabilities are explicitly **Out of Scope** (Non-Goals) and are handled exclusively within the Flutter mobile app and dedicated Web App.

---

## 4. References
- For system boundaries, see [TRD.md](file:///docs/TRD.md).
- For threat model, see [SECURITY.md](file:///docs/SECURITY.md).
