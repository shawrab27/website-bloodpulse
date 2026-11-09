# Quality Assurance & Testing Protocol — BloodPulse Website

## 1. Automated QA Harness & Viewport Suite (`src/dev/qa.js`)
The dev-only automated QA harness validates layout rules and kinematic constraints:
- **Harness Access**: Exposed on `window.__qa` when URL contains `?debug=1` (`src/dev/qa.js#L699`, commit `f2a539b`).
- **Harness Self-Test (`?qa_selftest=1`)**: Injects 5 layout/staging defects (`OUTSIDE_SAFE_RECT`, `KEEPOUT_INTERSECTION`, `MULTIPLE_CAPTIONS`, `GHOST_OPACITY`, `FORBIDDEN_FX_SHAPE`) and verifies 100% detection rate before restoring timeline (`src/dev/qa.js#L362`, commit `630e8f4`).
- **Target Viewport Matrix**: Validates bounds, safe areas, and caption plateaus across 7 canonical viewports (`docs/changelog/track-a.md#L126`):
  - Desktop: `1918x820`, `1366x657`, `1536x730`, `1920x940`, `2560x1080`.
  - Mobile & Tablet: `390x844`, `412x915`.
- **Perceptual Color QA**: `tools/qa-colors.mjs` verifies that all 20 scroll progress transition samples maintain perceptual OKLCH chroma $C \ge 0.04$ without grey plateau washouts (commit `dc2cd56`).

---

## 2. Core Scene Verification Checklist
- [ ] **Scene 01**: Butterfly 1 idle flap at $0.3\times$, logo render, 3 initial CTAs fade smoothly (`src/scenes/scene01.js`).
- [ ] **Scene 02**: Ambulance enters from left, contact beat at `(820, 790)` with bumper overlap $\ge 30\text{px}$ (100px measured in commit `57014bd`), 10 feather particles, camera shake $\le 6\text{px}$.
- [ ] **Scene 03**: Ambulance exits right; Butterfly 1 rests grounded at `(safe.left + 180, GROUND_Y - 47)` at `86 deg` with folded hindwings and contact shadow (`src/scenes/scene03.js`, commit `3b8f706`).
- [ ] **Scene 04**: Butterfly 2 enters from left edge `(-120, 720)`, hovers near Butterfly 1 in concern (`src/scenes/scene04.js`, commit `4ce2094`).
- [ ] **Scene 05**: Phone chassis elevates to center-right; screen displays `src/assets/screens/screen-bloodhub.webp` (`src/scenes/scene05.js`, commit `ee8551e`).
- [ ] **Scenes 06–09**: Broadcast pulse rings, national map beacon activation, B+ match selection, and live route tracking with standby failover (`src/scenes/scene06.js` through `src/scenes/scene09.js`, commit `080118f`).
- [ ] **Scenes 10–12**: Healing recovery, 6-feature phone tour, and finale butterfly swarm into logo (`src/scenes/scene10.js` through `src/scenes/scene12.js` TODO_CONFIRM).

---

## 3. Performance, Accessibility & Security Audits
- **Bundle Budgets**: `dist/assets/*.js` total $< 150\text{ KB}$ gzip; `dist/assets/*.css` $< 20\text{ KB}$ gzip; total load $< 3.0\text{ MB}` (`docs/TRD.md`).
- **Frame Rate Target**: Desktop $\ge 55\text{ fps}$ continuous scrub; mobile $\ge 30\text{ fps}$ (`src/engine/hud.js`).
- **Reduced Motion**: Verify `prefers-reduced-motion: reduce` completely disables Lenis smooth scroll and ScrollTrigger scrubbing, running steady low-frequency wing flap (`docs/DESIGN.md#section-7`).
- **Link Hygiene**: All outbound links enforce `target="_blank"` and `rel="noopener noreferrer"` (`docs/SECURITY.md#section-3.3`).

---

## 4. Planned Automation Suites (Track E)
- **`npm run qa:report`**: Automated multi-viewport screenshot and assertion report, replacing manual video review (`package.json` TODO_CONFIRM).
- **`npm run test:security`**: Automated test runner verifying all 27 security controls and absence proofs (`docs/SECURITY.md`, `package.json` TODO_CONFIRM).

---

## 5. References
- For telemetry shortcuts, see [DEBUGGING.md](file:///docs/DEBUGGING.md).
- For release gatekeeper, see [SETUP.md](file:///docs/SETUP.md).
