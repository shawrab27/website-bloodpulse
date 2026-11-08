# Local Setup & Environment Guide — BloodPulse Website

## 1. Prerequisites
- **Node.js**: Version $\ge 18.0.0$ (Vite 8 requirement in `package.json`).
- **npm**: Version $\ge 9.0.0$ (`package-lock.json` lockfile v3).
- **Git**: Modern git client.

---

## 2. Installation
Install locked dependencies via `npm ci` (`package.json`, `package-lock.json`):
```bash
npm ci
```
*Note: Always use `npm ci` rather than `npm install` to enforce checksum verification.*

---

## 3. Local Development Server
Start the local Vite development server:
```bash
npm run dev
```
- Default URL: `http://localhost:5173` (`package.json`).
- Available Dev Query Parameters:
  - `?debug=1`: Enables telemetry HUD, choreo overlay, and placeholder badges (`src/engine/wings.js#L64`, `src/config/screens.js#L130`).
  - `?qa_selftest=1`: Injects layout defect assertions for harness verification (`src/dev/qa.js#L362`, commit `630e8f4`).
  - `?lite=1`: Forces low-performance Lite mode (`src/config/layout.js`, commit `c639b68`).

---

## 4. Production Build & Preview
Compile the static distribution bundle into `dist/` (`package.json`):
```bash
npm run build
```
Preview the built static assets locally:
```bash
npm run preview
```

---

## 5. Release Gatekeeper Verification
Before cutting any release or merge, run the release check script:
```bash
npm run check:release
```
- Validates all 10 screen targets in `src/config/screens.js` are authentic WebP assets (`tools/check-release.mjs`, commit `7b0ee69`).
- Scans `dist/` bundle to assert zero placeholder strings or mock person names exist.

---

## 6. References
- For architecture overview, see [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md).
- For multi-track workflows, see [PLAN.md](file:///docs/PLAN.md).
