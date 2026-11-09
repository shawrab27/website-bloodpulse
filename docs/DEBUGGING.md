# Debugging & QA Telemetry Guide — BloodPulse Website

## 1. On-Screen Debug HUD (Key <kbd>D</kbd>)
The on-screen HUD provides live rendering and scroll telemetry without external developer tools (`src/engine/hud.js#L12-L32`):
- **Toggle**: Press <kbd>D</kbd> or <kbd>d</kbd> to show/hide `#debug-hud` (`src/styles/stage.css#L263-L320`).
- **Telemetry Indicators**:
  - `Scroll Progress`: Master timeline scroll completion percentage (`0%` to `100%`).
  - `Active Label`: Current scene anchor (`s1` through `s9` in `src/engine/timeline.js`).
  - `FPS`: Instantaneous frame rendering rate sampled via `performance.now()`.
  - `Velocity`: Lenis scroll velocity magnitude (`src/engine/scroll.js`).
  - `Wings 1 & 2`: Dynamic flapping frequency (`timeScale: 0.3` to `1.8`, `src/engine/wings.js`).
  - `Autoplay`: Drift validation ensuring progress advances strictly with user scroll.

---

## 2. Dev Query Parameters
Developer query flags enable targeted diagnostics and visual overlays:
- **`?debug=1`**:
  - **Choreo Telemetry Overlay**: Injected at bottom-right corner displaying Butterfly mode (`FREE_FLIGHT`, `TUMBLE`, `INJURED`), angle, declared range, and clamp status (`src/engine/wings.js#L64`, commit `3f70434`).
  - **Placeholder Badges**: Injects a `PLACEHOLDER` badge into the phone container when unverified Stitch reference screens are resolved (`src/config/screens.js#L125-L135`, commit `7b0ee69`).
  - **Harness Exposure**: Attaches the layout guard suite to `window.__qa` (`src/dev/qa.js#L699`, commit `f2a539b`).
- **`?qa_selftest=1`**:
  - Executes `window.__qa.selftest(vw, vh)` (`src/dev/qa.js#L362`, commit `630e8f4`).
  - Injects 5 deliberate defects (out-of-bounds, keep-out collision, caption collision, ghost opacity, forbidden shape) and validates 100% detection rate.
- **`?lite=1`**:
  - Forces low-performance mode (reduced particles, SVG filter bypass, DPR capped at 1.5) (`src/config/layout.js`, commit `c639b68`).

---

## 3. Automated QA Reports (Planned Track E)
As a deterministic replacement for manual video review, Track E introduces automated test reporting:
- **Planned Command**: `npm run qa:report` (PLANNED, owner: Track E, commit `c865bd8` on branch `track-e-qa-security`, not merged, via runner `tools/run-qa-suite.mjs` PLANNED, owner: Track E, commit `c865bd8` on branch `track-e-qa-security`, not merged).
- **Execution**: Runs headless browser sweeps across 7 target viewports (`1918x820`, `1366x657`, `1536x730`, `1920x940`, `2560x1080`, `390x844`, `412x915`).
- **Artifacts**: Generates visual frame captures and programmatic assertion tables, replacing video inspection (`docs/changelog/track-a.md#L126`, `src/dev/qa.js`).

---

## 4. References
- For QA protocols and test cases, see [TESTING.md](file:///docs/TESTING.md).
- For technical contracts, see [TRD.md](file:///docs/TRD.md).
