# Track D Changelog — Documentation Set & Governance

## [WP D.2b] - Evidence Fixes & Verification Audit for D.2
**Date:** 2026-11-10  
**Commits:**
- `7da3635 docs: item 1 mechanical removed-rule restoration and audit`
- `b12075b docs: item 2 path and npm script audit with planned owner annotations`
- `31aa851 docs: item 3 factual corrections for tracks, ports, map, and scenes`
- `ae1324f docs: item 4 collapse todo confirm to user and product owner blockers`
- `d9bc445 docs: item 5 release blockers, executable absence proofs, and changelog`
- `69a8e2a docs: clarify planned track c map assets in phases and todo-user-map`

### Summary
Executed comprehensive verification audit and evidence fixes for Track D documentation:
1. **Removed-Rule Audit (Item 1)**: Mechanically audited all lines removed by `git diff 4d293bf..HEAD -- README.md docs/SECURITY.md docs/TESTING.md`. Restored all missing rules into `docs/DEPLOYMENT.md`, `docs/SECURITY.md`, `docs/TESTING.md`, and `README.md`. Verified 199/199 hits across current repository tree with 0 missing.
2. **Path & Script Check (Item 2)**: Audited every backticked path and `npm run X` across `README.md`, `AGENTS.md`, and `docs/*.md` against `git ls-files` and `package.json`. Annotated all forward-looking items with `PLANNED (owner: ..., commit ...)` citing Track E commits (`qa:report` = `c865bd8`, `test:security` = `0f45a2a`, `qa:frames` = `c2268be`, `324392c` on `track-e-qa-security`), Track C map commit (`eae7a32`), and Track A/B/User owners. Automated script verified 0 missing.
3. **Factual Corrections (Item 3)**:
   - Story scenes 1–12 codified exclusively under Track A ownership; Track B owns only dev-only `info.html` and content (`FEATURES.md`, `PHASES.md`, `PLAN.md`, `TESTING.md`).
   - Port allocations corrected to Track A `5173`, Track B `5174`, Track C `5175`, Track E `5175`/`5180` and Chrome CDP `9222`/`9333` (sharing `5175`, non-concurrent). Removed invented `5176`/`5177`.
   - Real Bangladesh map delivery documented: delivered on `track-c-map-assets` (`e9b36e8..f4bbdc3`) and squash-merged into `phase-4-scenes-6-9` as `eae7a32`. Replaced stub references.
   - Standby donor removed from story scene catalog (retained strictly as Flutter app feature).
   - Phone screen architecture documented with single decision-pending item ("screenshot vs own HTML/CSS: decision pending").
4. **TODO_CONFIRM Consolidation (Item 4)**: Collapsed `TODO_CONFIRM` down to 12 actionable infrastructure and product owner blockers (production domain, VPS OS, Porjotok+ co-hosting, certbot status, web-app URL, Play Store ID/URL, App Store ID/URL, release dates, logo SVG, poster mockup, feed photos, product claims backend verification).
5. **Release Blockers & Absence Proofs (Item 5)**:
   - Recorded `BLOCKER` status in `docs/SECURITY.md` (Check 23) and `docs/ASSETS.md` for 8 placeholder `stitch-*.webp` files and `screen-donors-*.webp` (contains test accounts) with exact `npm run build` output evidence.
   - Replaced prose absence proofs for 11 N-A controls (01, 03, 05, 06, 09, 10, 15, 16, 17, 18, 19) with exact executable `git grep -nE "<pattern>" -- src index.html public` commands (asserted 0 matches). Matrix maintains 0 `PASS` and 26 `NOT_RUN` with 1 `BLOCKER`.

---

## [TASK D.1] - Complete Documentation Set & Architecture Contracts
**Date:** 2026-11-09  
**Commits:**
- `051d1ee docs: core documentation set`
- `66d1c11 docs: operations and integration specifications`
- `f247995 docs: security verification matrix and track-d changelog`
- `e2c7246 docs: WP D.2 audit and truth verification`
