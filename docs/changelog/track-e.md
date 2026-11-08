# Track E Changelog — QA Automation & Security Verification Suite

## [WP E.1] - Automated Visual QA Sweep & Report Generation
**Date:** 2026-11-09  
**Branch:** `track-e-qa-security`  
**Command:** `npm run qa:report`

### Summary
Built the automated visual QA reporting engine in `tools/qa-report.mjs` replacing manual video reviews. The tool drives headless Chrome via Chrome DevTools Protocol (CDP) and an embedded Vite dev server to inspect 48 checkpoints across Scenes 1–4 (12 checkpoints per scene) at the standard desktop ultrawide viewport `1918x820`.

### 1. Scripted Sweep Engine (`tools/qa-report.mjs`)
- **48 Checkpoints**: Exactly 12 checkpoints per scene across S1 ($t=0..1.0\text{s}$), S2 ($t=1.0..1.9\text{s}$), S3 ($t=1.9..2.8\text{s}$), S4 ($t=2.8..3.8\text{s}$).
- **Inspection Metrics**:
  - `progress` and timeline `time`
  - Active visible caption, effective opacity, and keep-out clearance
  - Telemetry heading modes for Butterfly 1 and Butterfly 2 (`FREE_FLIGHT`, `TUMBLE`, `INJURED`)
  - Precise 1920x1080 canvas coordinates bounding boxes for `butterfly-1`, `butterfly-2`, `ambulance`, and `phone-container`
  - Contact overlap (front 100px of ambulance vs Butterfly 1) and inter-butterfly distance
  - Layout guard violations computed directly by `runQACheck`
- **Embedded Vite Integration**: Uses Vite's `createServer` Node.js API with zero subprocess leaks and clean lifecycle teardown.

### 2. Artifact Outputs (`docs/qa/report/`, untracked)
- `report.json`: Full structured telemetry and violations for all 48 checkpoints.
- `summary.txt`: Concise executive summary (strictly $\le 40$ lines, exactly 14 lines on clean run) with one line per scene and violation breakdown.
- `sheet-sN.webp`: 4x3 contact sheets compositing 12 thumbnails (480px width) per scene on `#180C10` background, each strictly $\le 200\text{ KB}$:
  - `sheet-s1.webp`: **35.0 KB**
  - `sheet-s2.webp`: **40.5 KB**
  - `sheet-s3.webp`: **33.4 KB**
  - `sheet-s4.webp`: **43.3 KB**

### 3. Quantitative Performance Telemetry
- Browser `PerformanceObserver` tracks long tasks ($\ge 50\text{ms}$).
- `requestAnimationFrame` loop tracks max frame gap.
- No subjective FPS claims made. Verified: **0 long tasks**, max frame gap: **250ms**.

### 4. Defect Injection Self-Test (`node tools/qa-report.mjs --self-test`)
- Injected 2 deliberate defects during sweep:
  1. Scene 1 Checkpoint 6: Injected `caption-s4` ghost opacity ($0.500$) outside active scene window. Flagged: `GHOST_OPACITY` and `BUTTERFLY_CAPTION_COLLISION`.
  2. Scene 2 Checkpoint 8: Injected forbidden `<circle>` SVG shape into `#impact-particles`. Flagged: `FORBIDDEN_FX_SHAPE`.
- Report flagged `FAIL` on Scenes 1, 2, 3 with 52 detected violations, generated `summary.txt` (40 lines), and terminated with non-zero exit code (1).
- Clean sweep (`npm run qa:report`) achieved 48/48 checkpoints **PASS** with **0 violations** and exit code 0.
