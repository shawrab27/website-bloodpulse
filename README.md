# BloodPulse Website — Narrative Storytelling Platform

The official standalone scroll-driven storytelling website for BloodPulse, Bangladesh's national blood donation and emergency life-saving platform (`docs/PRD.md`).

---

## 1. Architectural Highlights
- **Scroll-Driven SVG Canvas**: Pinned $1920 \times 1080$ virtual canvas (`index.html#canvas-stage`) synchronized with a master GSAP timeline across 950vh (`src/engine/timeline.js`, `src/config/pacing.js`, commit `080118f`).
- **Smooth Momentum**: Virtual scroll smoothing driven by Lenis (`src/engine/scroll.js`).
- **Mathematical Layout**: Dynamic `VISIBLE_RECT` and `SAFE_RECT` layout calculation under CSS cover scaling, with interactive keep-out clearance (`src/config/layout.js`, commit `8b737f0`).
- **Velocity-Coupled Kinematics**: Butterfly wing flap frequency couples to scroll velocity with natural return damping (`src/engine/wings.js`, commit `7c32f3f`).
- **100% Static & Secure**: Zero backend APIs, zero database connections, and zero authentication handling by design (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/AUTH.md`).
- **Authentic App Showcase**: Embeds authentic Flutter mobile app screenshots inside an animated 3D phone chassis (`src/config/screens.js`, commit `7b0ee69`).

---

## 2. Quickstart & Local Development

Install locked dependencies via `npm ci` (`package.json`):
```bash
npm ci
npm run dev
```
Open `http://localhost:5173` in your browser (`package.json`).

Compile production static bundle:
```bash
npm run build
npm run preview
```

---

## 3. Developer Diagnostics & QA Shortcuts
- **On-Screen Debug HUD**: Press <kbd>D</kbd> to toggle live FPS, velocity, and wing speed telemetry (`src/engine/hud.js`).
- **Choreo Telemetry Overlay**: Append `?debug=1` to display butterfly heading modes, clamping bounds, and screen badges (`src/engine/wings.js#L64`, `src/config/screens.js#L130`).
- **QA Self-Test**: Append `?qa_selftest=1` to assert automated defect detection in dev harness (`src/dev/qa.js#L362`, commit `630e8f4`).
- **Release Verification**: Run `npm run check:release` to verify authentic screen assets (`tools/check-release.mjs`).

---

## 4. Multi-Track Workflows & Governance
Project development is partitioned into five isolated worktrees (`docs/PLAN.md`):
- **Track A**: Animation, Stage & Choreography (Port `5173`)
- **Track B**: Story Completion & Info Sections (Port `5174`)
- **Track C**: National Map & Vector Assets (Port `5175`)
- **Track D**: Documentation & Developer Operations (Port `5176`)
- **Track E**: QA Automated Testing & Security (Port `5177`)

---

## 5. Documentation Directory
- Architecture & Pipeline: [docs/ARCHITECTURE.md](file:///docs/ARCHITECTURE.md)
- Design Tokens & Storyboard: [docs/DESIGN.md](file:///docs/DESIGN.md)
- Product Requirements: [docs/PRD.md](file:///docs/PRD.md)
- Technical Contracts: [docs/TRD.md](file:///docs/TRD.md)
- Implementation Roadmap: [docs/PHASES.md](file:///docs/PHASES.md)
- Multi-Track Coordination: [docs/PLAN.md](file:///docs/PLAN.md)
- Security Verification Matrix: [docs/SECURITY.md](file:///docs/SECURITY.md)
- Testing & QA Protocol: [docs/TESTING.md](file:///docs/TESTING.md)
- Local Setup Guide: [docs/SETUP.md](file:///docs/SETUP.md)
- Debugging & Telemetry: [docs/DEBUGGING.md](file:///docs/DEBUGGING.md)
