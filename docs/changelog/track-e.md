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

## [WP E.2] - Security Verification Test Suite (OWASP Checks 01-27)
**Date:** 2026-11-09  
**Branch:** `track-e-qa-security`  
**Command:** `npm run test:security`

### Summary
Implemented a comprehensive, zero-dependency (Node.js built-ins only) security verification test suite in `tests/security/` covering the 27 OWASP and Cloud Security checks. The test suite honestly evaluates the current codebase and deployment specifications, producing an ASCII terminal report table and terminating with exit code 1 due to 4 detected honest codebase failures.

### 1. Test Architecture (`tests/security/`)
- `tests/security/common.mjs`: Shared assertion engine and utilities (regex secret scanners, file walkers, HTML/JS AST-free parsers, table formatter) using only `node:fs`, `node:path`, `node:child_process`, and `node:url`.
- `tests/security/01-authentication.test.mjs` through `tests/security/27-test-and-report.test.mjs`: One dedicated test module per security check ID.
- `tests/security/runner.mjs`: Orchestrator that runs all 27 tests sequentially, tabulates results, displays honest failures, and enforces exit code 1 if any check fails.

### 2. Check Breakdown & Evidence

#### N/A Checks (Proven by Absence: 11/11 Passed)
- **Check 01 (Authentication):** PASS. Proven by absence: 0 `<form>` elements, 0 `<input type="password">`, 0 auth tokens in `localStorage`/`sessionStorage`.
- **Check 03 (Lock the database):** PASS. Proven by absence: 0 database drivers (pg, mysql, mongodb, redis) in `package.json` or source imports.
- **Check 05 (Hash passwords):** PASS. Proven by absence: pure static client application; 0 credential ingestion or storage mechanisms.
- **Check 06 (Server-side validation):** PASS. Proven by absence: 0 form submit handlers or mutation endpoints.
- **Check 09 (Lock admin routes):** PASS. Proven by absence: 0 admin routes, panels, or privileged dashboards.
- **Check 10 (Parameterized queries):** PASS. Proven by absence: 0 SQL query executions or database adapters.
- **Check 15 (Secure cookies):** PASS. Proven by absence: 0 `document.cookie` reads or writes across `src/` and `dist/`.
- **Check 16 (CSRF protection):** PASS. Proven by absence: 0 state-changing HTTP mutation requests, cookies, or cross-site payloads.
- **Check 17 (Expiring reset links):** PASS. Proven by absence: 0 password recovery or account management mechanisms.
- **Check 18 (Upload limits):** PASS. Proven by absence: 0 `<input type="file">` elements or multipart upload endpoints.
- **Check 19 (Verify prices):** PASS. Proven by absence: 0 e-commerce gateways (Stripe/PayPal), checkout buttons, or pricing APIs.

#### Applicable Checks (16 Checks: 12 Passed, 4 Honest Failures)
- **Check 02 (Hide API keys):** PASS. 0 API keys or secret tokens found across `src/` and `dist/`.
- **Check 04 (Enforce HTTPS):** PASS. HTTP->HTTPS 301 redirection, TLS 1.2/1.3 listener, and HSTS verified in Nginx configuration (`docs/DEPLOYMENT.md`).
- **Check 07 (Block XSS):** **FAIL**. Detected XSS sinks: `.innerHTML =` usage in `src/config/screens.js:140`, `src/engine/wings.js:194`, and compiled output `dist/assets/index-*.js`.
- **Check 08 (Log suspicious activity):** PASS. Nginx access log and error log (level: `warn`) verified in deployment configuration.
- **Check 11 (Env variables):** PASS. 0 `.env` files exposed in `dist/`, 0 unignored `.env` files in git, and 0 `process.env` references in client bundle.
- **Check 12 (Rate limiting):** **FAIL**. Nginx configuration in `docs/DEPLOYMENT.md` does not specify `limit_req_zone` or `limit_req` directives.
- **Check 13 (Restrict CORS):** PASS. 0 wildcard CORS headers and `connect-src 'none'` CSP directive verified.
- **Check 14 (Security headers):** PASS. All 6 critical headers (`HSTS`, `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection`, `Referrer-Policy`) present in Nginx configuration.
- **Check 20 (Debug mode off):** **FAIL**. Production bundle contains active debug artifacts: 19 `console.log()` calls, 3 debug query flag checks (`debug=1`), and 1 `qa_selftest` flag check.
- **Check 21 (Update dependencies):** PASS. `npm audit` reports 0 vulnerabilities.
- **Check 22 (Remove unused packages):** PASS. All production dependencies (`gsap`, `lenis`) are actively imported and used.
- **Check 23 (Exposed files):** PASS. 0 `.map` source maps, `.env`, `.git`, or docs in `dist/`.
- **Check 24 (Scan Git history):** PASS. 0 private keys, certificates, or tokens detected across repository git commit history.
- **Check 25 (Revoke leaked keys):** PASS. 0 active or historical leaked API keys identified; revocation ledger clean.
- **Check 26 (Full security review):** PASS. Static asset surface, dependency tree, and zero external navigation links verified.
- **Check 27 (Test + report):** **FAIL**. Meta-audit accurately flags overall suite failure due to Checks 07, 12, and 20.

### 3. Exit Code Contract
Exits with code 1 upon detection of any check failure, honestly reporting codebase vulnerabilities without modifying read-only application code (`src/` and `deploy/`).

## [WP E.4] - Full-Story Frame Capture (Replaces Video Review)
**Date:** 2026-11-09  
**Branch:** `track-e-qa-security`  
**Command:** `npm run qa:frames`

### Summary
Built the automated full-story frame capture tool in `tools/qa-frames.mjs` replacing manual video reviews across arbitrary worktrees. The engine serves any worktree's Vite project on demand (defaulting to current repo root), drives headless Chrome over CDP without `?debug` or HUD overlays, emulates `prefers-reduced-motion: no-preference`, samples center background colors, burns in `p` telemetry labels onto 480px contact sheet tiles, and outputs all untracked artifacts to `docs/qa/frames-<hash>/`.

### 1. Flexible CLI Configuration
- Usage: `npm run qa:frames -- [--root <path>] [--count 48] [--from 0] [--to 1] [--vw 1918] [--vh 820] [--port 5180] [--cdp-port 9333]`
- `--root`: Serves the targeted worktree's Vite project (enables capturing Track A/B/C/D without merging).
- Ports configurable: Defaults to Vite `5180` and CDP `9333` (strictly avoiding Track C's port `5175`).
- Viewport emulation: Standard desktop ultrawide `1918x820` with `deviceScaleFactor: 1`.

### 2. High-Fidelity Seeking & Frame Capture
- **Seeking Mechanism**: Uses `window.__qa` if present; otherwise applies Lenis immediate scroll with 2 rAF + 150ms settling time.
- **Single Frames (`f-<p>.webp`)**: 960px width individual frame snapshots for deep inspection.
- **4x3 Contact Sheets (`sheet-01..NN-<hash>.webp`)**: 480px tiles with burned-in `p: 0.XXXX` SVG text labels in a 4x3 grid (12 tiles/sheet), each strictly $\le 200\text{ KB}$:
  - `sheet-01-0f45a2a.webp`: **36.7 KB**
  - `sheet-02-0f45a2a.webp`: **51.1 KB**
  - `sheet-03-0f45a2a.webp`: **78.9 KB**
  - `sheet-04-0f45a2a.webp`: **78.9 KB**
  - Total Sheet Size: **245.5 KB**
- **Telemetry (`frames.json`)**: Per-frame `p`, `activeCaptionId`, `b1Mode` + heading, `b2Mode` + heading, Sharp-sampled center background hex (`bgColour`), and visible SVG circles/ellipses/rings (`visibleShapes`).

### 3. Self-Test Mode (`node tools/qa-frames.mjs --self-test`)
- Captures 3 evenly spaced frames ($p=0, 0.5, 1$).
- Verifies directory name and sheet file names contain short git hash `<hash>`.
- Confirms burned-in `p` labels, single frame exports, and contact sheet within $200\text{ KB}$ budget (**18.0 KB**).
- Terminal output finishes with mandatory `SEND THESE:` manifest block.

## [WP E.4b] - Enhanced Frame Telemetry, Corner Sampler & Dirty Root Guard
**Date:** 2026-11-09  
**Branch:** `track-e-qa-security`  
**Command:** `npm run qa:frames`

### Summary
Enhanced `tools/qa-frames.mjs` with:
1. **Corner Background Sampler (`bgCorner`)**: Measures the average color of an 8x8 patch at design coordinates $x=200, y=90$ (inside SAFE_RECT top-left) while foreground layers (`#captions-layer`, `#hero-layer`, `#floating-cta`, `#hud`, butterflies, ambulance, phone, map, tracking elements, impact FX) are temporarily hidden, matching caption-contrast sampler isolation. Computes standard WCAG relative luminance.
2. **Separated Center Pixel (`centerPixel`)**: Kept separately from `bgCorner`. The center pixel is no longer conflated with "BG".
3. **Comprehensive Single-Line Frame Log**: Each frame now prints B1 mode+heading, B2 mode+heading, ambulance front $x$ coordinate (in design pixels), visible circle/ellipse/ring selectors (with count grouping), active caption, `bgCorner` (with luminance), and `centerPixel`. Exactly one console line per frame.
4. **Dirty Root Guard**: Refuses to run if `git status --porcelain --untracked-files=no` in `--root` is non-empty, printing all dirty files and explaining that the short commit hash would otherwise misrepresent uncommitted code.
5. **End Summary**: Outputs min/max `bgCorner` relative luminance and the count of frames with visible rings across the capture sweep.

