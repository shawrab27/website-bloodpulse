# Setup Guide — BloodPulse Website

## Prerequisites
- Node.js (v18+ recommended; verified on Node 24.19.0) and `npm`.
- Google Chrome (only needed when running headless screenshot/QA scripts in `tools/`).

## Install & Run
```bash
npm install
npm run dev
```
- `npm run dev` starts Vite (`package.json`).
- Shared layout preview page: `/layout-preview.html` (`src/shared/preview.js`).
- Story stage page: `/index.html` (`src/main.js`).

## Build & Verify
```bash
npm run build
npm run preview
npm run check:release
```
- `npm run build` outputs production bundles into `dist/`.
- `npm run check:release` runs `node tools/check-release.mjs`.

## Fonts & Assets
- Self-hosted `.woff2` fonts live in `public/fonts/` (`Anek Latin`, `Anek Bangla`, `Inter`) and are loaded via `src/shared/fonts.css` (no external CDN).
- Never commit `.env` or API keys to this repository.
