# Debugging Guide — BloodPulse Website

## Dev Mode & Debug HUD
- In development (`import.meta.env.DEV`), `src/main.js` initializes the QA harness (`src/dev/qa.js`) and Debug HUD (`src/engine/hud.js`).
- Press <kbd>D</kbd> or append `?debug=1` to inspect scroll progress, active scene, and FPS telemetry.

## Layout & Theme Preview
- Open `/layout-preview.html` (`src/shared/preview.js`) to test `TopBar`, `PageHero`, `Card`, `Button`, and `Footer` across:
  - Themes: `light` / `dark` (`localStorage.bp_theme`)
  - Languages: `en` / `bn` (`localStorage.bp_lang`)
  - Text sizes: `90%–130%` (`localStorage.bp_text_size` via person menu slider)

## QA & Verification Scripts (`tools/`)
- `npm run check:release` (`tools/check-release.mjs`): Release readiness checks.
- `node tools/run-qa-suite.mjs`: Launches Vite + headless Chrome via CDP to capture multi-viewport screenshots.
- `node tools/qa-colors.mjs` / `node tools/qa-caption-contrast.mjs`: Color and contrast checks.
- `node tools/verify-bd-map.mjs`: Verifies Bangladesh district SVG map (`src/assets/geo/`).

## Known Issues & Rules
- Check `docs/rules/KNOWN_ISSUES.md` before modifying story captions, CSP headers, `innerHTML` usage in `src/config/screens.js` / `src/engine/wings.js`, or `--scroll-height`.
