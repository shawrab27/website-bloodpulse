# API Specification — BloodPulse Website

## 1. Architectural Status: N/A by Design
The BloodPulse marketing website hosts **no server-side API endpoints and makes no client-side runtime API requests** (`docs/TRD.md#section-1`, `src/main.js`).

---

## 2. Exact Architectural Boundary
- **Zero API Endpoints**: The website contains no server runtime, REST endpoints, GraphQL schemas, or WebSocket servers (`package.json`).
- **Zero Runtime Data Fetching**: Client JavaScript contains no `fetch()` or `XMLHttpRequest` calls to backend services (`src/main.js`, `src/engine/timeline.js`).
- **Static Screen Asset Switching**: Phone interface transitions are executed entirely client-side by resolving bundled WebP image assets in memory (`src/config/screens.js`, commit `7b0ee69`).
- **External Network Scope**: Network activity is restricted strictly to browser navigation when visitors click outbound anchor tags (`index.html`, `src/scenes/scene01.js`).

---

## 3. What Would Change It
An API integration would be required only if the site were expanded to include:
1. Live platform statistics (e.g., dynamic counters of fulfilled requests or active donors across 64 districts).
2. Direct backend contact form submissions or newsletter subscriptions.
3. Third-party content management system (CMS) integration for dynamic blog or news updates.

All dynamic emergency operations belong exclusively to the Flutter mobile application and web app platforms (`docs/PRD.md#section-5`).

---

## 4. References
- For static site architecture, see [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md).
- For security boundaries, see [SECURITY.md](file:///docs/SECURITY.md).
