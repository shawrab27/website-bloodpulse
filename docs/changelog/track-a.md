# Track A Changelog — Asset Ingestion & Screen Placeholder System

## [TASK A.0] - Screen Placeholders & Asset Gatekeeper
**Date:** 2026-11-06  
**Commit:** `chore: screen placeholders`

### Summary
Established the single-source-of-truth asset pipeline for Flutter app screens, converting Stitch reference designs into optimized WebP placeholders and implementing a strict release gatekeeper script.

### 1. WebP Placeholder Generation
All 8 Stitch reference PNGs from `src/assets/img/stitch-ref/` were converted to WebP (`quality: 80`, max width `585px`) into `src/assets/screens/placeholder/` using `tools/convert-placeholders.mjs` (via `sharp`). Each file is strictly under the 200 KB limit:
- `stitch-donors.webp`: **32.2 KB** (was 272.5 KB PNG)
- `stitch-healthhub.webp`: **33.4 KB** (was 275.6 KB PNG)
- `stitch-poster.webp`: **42.8 KB** (was 181.0 KB PNG)
- `stitch-community.webp`: **45.7 KB** (was 389.9 KB PNG)
- `stitch-standby.webp`: **61.8 KB** (was 526.5 KB PNG)
- `stitch-tracking.webp`: **65.1 KB** (was 584.5 KB PNG)
- `stitch-profile.webp`: **100.7 KB** (was 1005.5 KB PNG)
- `stitch-feed.webp`: **122.8 KB** (was 1207.4 KB PNG)

Real production screen:
- `screen-bloodhub.webp`: **118.7 KB** (copied to `src/assets/screens/screen-bloodhub.webp`)

### 2. Single-Source-of-Truth Resolver (`src/config/screens.js`)
Configured `SCREENS = { donors, tracking, standby, feed, healthhub, community, pulseai, profile, poster, bloodhub }`:
- Checks `src/assets/screens/screen-<name>.webp` first; if present, resolves to real asset with `isPlaceholder: false`.
- Falls back to `src/assets/screens/placeholder/stitch-<name>.webp` with `isPlaceholder: true`.
- `pulseai` has NO placeholder (Stitch project has none): resolves to an inline SVG marked `TODO-ASSET` (`isPlaceholder: true`, `isTodoAsset: true`).
- `bloodhub` resolves directly to `screen-bloodhub.webp` (`isPlaceholder: false`).
- Added `setPhoneScreen(key)` helper and `updatePlaceholderBadge(screen)` helper.
- Applied `object-fit: cover; object-position: top;` and `preserveAspectRatio="xMidYMin slice"` so tall screens display their top app bar and header area.

### 3. Debug Overlay
- When loading with `?debug=1`, any screen with `isPlaceholder: true` displays a small styled `PLACEHOLDER` badge inside the phone frame.

### 4. Release Gatekeeper (`tools/check-release.mjs` & `npm run check:release`)
- Verifies all 10 entries in `SCREENS`. Fails if any screen is a placeholder or TODO asset.
- Scans `dist/` bundle for forbidden strings (`stitch-ref`, `placeholder/`, mock data `Sarah Jenkins`, `Tanvir`, `Rahman Kabir`).
- Exit code 1 when placeholders or mock data are detected; blocks release until all real screenshots are provided.
