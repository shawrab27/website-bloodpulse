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

## [TASK A.1] - Choreography & Look Fix
**Date:** 2026-11-07  
**Commits:**
- `7c32f3f fix: heading modes`
- `ee49dbb fix: ambulance palette`
- `788ef33 fix: emergency background`
- `5a32efb feat: butterfly 1 fall and hit`
- `4ce2094 feat: butterfly 2 entry from left`
- `92f49c7 fix: sync butterfly modes with master timeline`
- `982a380 fix: free flight range bounds warning check`

### Summary
Resolved the root-cause heading lock from Stage A2 where physical heading logic clamped butterfly rotation to `[-35, 35] deg` and overrode timeline keyframes. Implemented dedicated HEADING MODES, scripted Butterfly 1's dramatic fall and hit sequence, ambulance contact beat with impact ring and sparks, Butterfly 2 entry from left, dark maroon ambulance palette restoration, and clean calm-to-emergency background crossfade with static vignette.

### 1. Root Cause Resolution & Heading Modes (`src/config/choreo.js`, `src/engine/wings.js`)
- **Root Cause Confirmed**: In Stage A2, the shared ticker continuously invoked `updateHeading()`, which computed banking angles from motion tangent clamped to `[-35, 35] deg` and overwrote `rotation`. During downward descent, this wiped out tumbling rotations and forced heading 0 deg.
- **Heading Modes System**:
  - `FREE_FLIGHT`: Tangent heading with smooth damping, clamped to `[-35, 35] deg`.
  - `TUMBLE`: Scripted rotation keyframes on timeline, monotonic, no angle wrap, strictly bounded to `[0, 180] deg`.
  - `INJURED`: Scripted ground lying pose, strictly bounded to `[70, 110] deg`.
  - Debug HUD (`?debug=1`) telemetry overlay displays mode, current angle, and clamp status for each butterfly in real time.
- **Timeline Synchronization**: `ensureSharedTicker()` continuously binds Butterfly 1's mode and state to `masterTimeline.time()`:
  - `t < 0.10s`: `FREE_FLIGHT` (normal flapping)
  - `0.10s <= t < 1.60s`: `TUMBLE`, `state: normal` (slow S-curve descent, rotation 0 -> 165 deg)
  - `1.60s <= t < 2.45s`: `TUMBLE`, `state: injured` (hit, knockback, slide)
  - `t >= 2.45s`: `INJURED`, `state: injured` (settled lying on ground at 90 deg)

### 2. Butterfly 1 Fall, Ambulance Hit & Contact Beat (`src/scenes/scene01.js`, `src/scenes/scene02.js`, `src/scenes/scene03.js`)
- **Scene 1 (Fall)**: Slow S-curve descent from `(960, 320)` to road level `(920, 680)`, rotating 0 -> 165 deg (upside-down) with subtle wobble.
- **Scene 2 (Hit & Contact Beat)**:
  - Ambulance enters from the left (`x: -950 -> 600`).
  - Contact beat at `(HIT_X: 820, HIT_Y: 790)`: 2-frame hold (0.04s), `#impact-ring` expansion and fade (350ms, transform & opacity only), 8 directional spark particles (`#impact-particles`), stage camera shake (`<= 6px` for 250ms).
  - DOM Reordering: `#butterfly-1` placed before `#ambulance` in SVG document order so the ambulance front bumper strikes and passes over the butterfly rather than sliding underneath.
  - Knockback: Butterfly 1 knocked back and slightly upward to `(710, 720)`, rotation overshoots to 195 deg then settles back toward 160 deg.
- **Scene 3 (Injured Rest)**:
  - Ambulance drives off to right edge (`x: 2400`).
  - Butterfly 1 slides and drops to `(360, 885)` into `INJURED` pose (`rotation: 90 deg`, folded left wings, weak faint spasms).

### 3. Butterfly 2 Entry from Left (`src/scenes/scene04.js`)
- Butterfly 2 enters from the LEFT edge `(-120, 720)` along a curved motion path in `FREE_FLIGHT` toward Butterfly 1 at `(440, 810)`.
- Decelerates and hovers near Butterfly 1 in concern with a -25 deg tilt.
- Toward the end of Scene 4, lifts and turns toward the right (`rotation: 15 deg`) as the mobile phone emerges into Scene 5.

### 4. Ambulance Palette Restoration (`src/assets/svg/ambulance.svg`, `index.html`)
- Restored dark maroon chassis `#4A1A22` (was light pink `#D37B85`).
- Vibrant blood red stripe `#C30121` and dark bumpers/chassis `#2E0E14`.
- Crisp white windows `#FFF8F7`, emergency beacon accents `#E82C40`, and white Star of Life insignia.

### 5. Background Crossfade & Vignette (`src/scenes/scene02.js`, `index.html`)
- Replaced muddy mid-pink tone with clean, crisp gradients:
  - Calm: `#FFF7F5` -> `#FDEEEB` -> `#F9DDD8`
  - Emergency: `#3A1218` -> `#250A0F` -> `#160509`
- Tightened Calm -> Emergency crossfade to a 10vh window (`duration: 0.10s`), completing strictly before the ambulance enters.
- Added static radial vignette `#bg-vignette` (opacity-only tween).
- Pruned ambient particles to 4 desaturated bokeh shapes (`#p-1` through `#p-4`, opacity `<= 0.08`, fill `#C4B5B8`).

### 6. QA Verification
- 12 QA screenshots captured at scroll points `0%, 5%, 10%, 20%, 30%, 40%, 50%, 60%, 70%, 80%, 90%, 100%` into `docs/qa/982a380/`.
- Telemetry confirmed all modes remain strictly within bounds with 0 clamp warnings across all scroll points.
- Production build passes with 0 errors (`npm run build`). Release check gatekeeper verified (`npm run check:release`).
