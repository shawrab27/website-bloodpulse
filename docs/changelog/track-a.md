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

## [TASK A.2v3] - Global Systems & Scenes 1–4 Perfection
**Date:** 2026-11-07  
**Commits:**
- `f2a539b test: layout guard` (WP0)
- `8f5e728 fix: safe area and zones` (WP1)
- `a412ffb feat: butterfly 1 motion v3` (WP2)
- `7a5ed34 fix: butterfly 2 entry` (WP3)
- `d1fb33f fix: impact fx` (WP4)
- `d66f1f1 feat: dusk and siren background` (WP5)
- `12f29d5 fix: wing overlap` (WP6)
- `c630ac9 fix: scrubbed states` (WP7)
- `c639b68 feat: lite mode` (WP8)

### Summary
Comprehensive architectural hardening and visual perfection across global layout systems and Scenes 1–4:
- **WP0 (Layout Guard)**: Built dev-only automated QA validation harness (`src/dev/qa.js`) accessible via `window.__qa` on `?debug=1`. Validates safe boundaries, caption plateaus, ghosts, multiple simultaneous captions, butterfly collisions, and scrub reversibility across forward and backward sweeps.
- **WP1 (Safe Area & Zones)**: Implemented mathematical layout calculations in `src/config/layout.js` computing `VISIBLE_RECT` and `SAFE_RECT` dynamically under CSS cover scaling (`Math.max(vw/1920, vh/1080)`). Defined distinct portrait (top-caption / bottom-subject) and landscape (split-screen) zones with zero raw magic coordinates.
- **WP2 (Butterfly 1 Motion v3)**: Scripted exact S1-S3 choreography: initial position at `b1Start` (`safe.right - 200`, upper third, >40px clear of hero overlay); first 4vh single U-turn `0 -> 180 deg` (`power2.inOut`); monotonic descent in y along horizontal S-curve with heading strictly 180 deg; ambulance contact beat with >= 30px front bumper overlap; knockback behind ambulance front; drop to `b1Injured` on ground (`safe.left + 175, GROUND_Y - 15, 90 deg`, margin >= 80px). Implemented direction-aware heading blending back to 0 deg on scroll up.
- **WP3 (Butterfly 2 Entry)**: Butterfly 2 starts strictly offstage (`b2Start.x, b2Start.y`) with opacity 0 (zero ghost opacity in S1-S3). Becomes fully opaque at frame 1 of Scene 4 (`timeline.set(butterfly2, { opacity: 1 }, 's4')`), glides along arced S-curve head-leading to `b2Hover`, maintaining distance >= 1.2x wingspan horizontally and >= 0.8x wingspan vertically. Exits toward right (`b2Exit`) without overlapping Butterfly 1 or any caption.
- **WP4 (Impact FX)**: Completely eliminated all `<circle>` and `<ellipse>` elements from FX layers. Replaced with 10 directional feather / wing-scale `<path>` particles in maroon `#4A1A22` and red `#C30121`. Added 2-frame hold (0.04s), stage shake <= 6px for 250ms, and squash-and-stretch on Butterfly 1 (`scaleX: 1.15, scaleY: 0.70` -> `scaleX: 0.85, scaleY: 1.20` -> `scale: bScale`), all scrubbed on master timeline.
- **WP5 (Dusk & Siren Background)**: Removed all bokeh/bubble circles. Implemented multi-layered background system: CALM (`#FFF4F2 -> #F5B8BC`), DUSK (`#1B2140 -> #3B1D33`), PEACH (`#FFD9C9`), SIREN (alternating red `#C30121` and soft blue `#6FA8FF` radials at 1.25 Hz), SPOTLIGHT (warm `#FFE9D6` at 25%), and VIGNETTE. Built `tools/qa-colors.mjs` verifying all 20 transition samples exceed the 20% saturation threshold.
- **WP6 (Wing Art & Flap)**: Translated hindwings up 6 units (`transform="translate(0, -6)"`), removed forewing tilt, and ensured fore and hind wings visually overlap at every flap state (`scaleX: 1.0 -> 0.5`) with the red body visible between them. Generated 5-pose sheet (`docs/qa/wing-poses.png`) confirming poses at 0, 30, 90, 165 deg and injured.
- **WP7 (Scrubbed States)**: Scrubbed all captions, FX, and backgrounds 100% on master timeline. Ensured all captions have a clear plateau (opacity >= 0.90 for >= 40% of scene budget) and reach opacity 0 with a >= 12vh gap before the next scene starts. Fast scrubbing forward and reverse leaves zero ghosts or state hysteresis.
- **WP8 (Phones & Lite Mode)**: Enabled Lite Mode when `hardwareConcurrency <= 4` or `deviceMemory <= 4` or `?lite=1` (fewer particles, DPR capped at 1.5, blur/filters disabled). Completely unblocked phone screens by removing mobile fallback barrier. Responsive portrait layout rules place Butterfly 1 at upper right unclipped, ambulance entering lower half (`x starts at -100`, `ground at y=760`), Butterfly 2 entering top-left, and captions centered at top with >= 16px safe margin.
- **QA Sweep Acceptance**: `window.__qa.sweep(2)` achieved **0 violations across all 7 viewports** (`1918x820`, `1366x657`, `1536x730`, `1920x940`, `2560x1080`, `390x844`, `412x915`). Captured 16 viewport screenshots into `docs/qa/1918x820/` and `docs/qa/390x844/`. Production build succeeds with 0 errors.


## [STAGE B] - Phase 4: Scenes 6-9 (Scroll-Driven Phones & National Map)
**Date:** 2026-11-07  
**Commits:**
- `080118f feat: scenes 6-9 stage foundation and layout`
- `bff773d feat: scenes 6-9 scroll choreography and transitions`

### Summary
Completed the full implementation of Stage B (Scenes 6 through 9), bringing the total scroll distance to 950vh across Scenes 1-9. Built modular scene orchestrations for donor list exploration (S6), Bangladesh national map and district broadcast pulse (S7), compatible donor match discovery (S8), and live delivery tracking with automatic standby failover (S9).

### 1. Pacing & Budget Expansion (`src/config/pacing.js`, `src/engine/timeline.js`)
- Added scene scroll budgets:
  - `s6`: **110 vh** (Donor list & broadcast request)
  - `s7`: **120 vh** (National map & district pulses)
  - `s8`: **90 vh** (Compatible donor match)
  - `s9`: **130 vh** (Live tracking, standby reroute & arrival)
- Total scroll budget across scenes 1-9 is exactly **950 vh** (`<= 950vh` requirement met).
- Updated master timeline labels: `['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9']` with proportional label offsets.

### 2. Scene 06 — Donor List & Broadcast (`src/scenes/scene06.js`, `index.html`)
- Butterfly 2 navigates from hover position to "Find Now" target (`TAP_FIND_NOW = { x: 1160, y: 510 }`).
- Screen tap ripple effect expands on screen, and phone crossfades from `bloodhub` to `donors`.
- Butterfly 2 moves down to the "Request to All" action button (`TAP_REQUEST_ALL = { x: 1160, y: 820 }`) and triggers tap ripple.
- Broadcast rings (`#phone-broadcast-rings`) radiate outward from the phone across the canvas.
- Caption S6 ("Find donors near you." / "Filter by blood group and area, then request all.") fades in and out.

### 3. Scene 07 — National Map & 64 Districts Pulse (`src/scenes/scene07.js`, `index.html`)
- Smartphone shifts aside to the right edge (`x: 1750, y: 200, opacity: 0.1`).
- Bangladesh map stage (`#map-stage`) fades in with official geometry stub markers (`TODO-USER-MAP`).
- Dhaka centroid hub initiates expanding concentric request pulse waves across the country.
- 8 labeled blood-group donor butterflies (`O+`, `A+`, `B+`, `AB+`, `O-`, `A-`, `B-`, `AB-`) distributed across divisions react in a staggered sequence as the wave reaches them.
- Caption S7 ("All 64 districts." / "The request widens step by step until someone responds.") fades in and out.

### 4. Scene 08 — Compatible Donor Match (`src/scenes/scene08.js`, `index.html`)
- Compatible donor butterfly (`B+`, `donor-bp`) illuminates with a glowing emerald halo and elevates.
- The remaining 7 donor butterflies dim to 0.3 opacity.
- Connection trail line fades in; travel dot traces curved trajectory from Sylhet to Dhaka using `MotionPathPlugin`.
- "MATCH FOUND" badge scales in at stage center (`x: 960, y: 440`).
- Caption S8 ("A match." / "A compatible donor accepts your request.") fades in and out.

### 5. Scene 09 — Live Tracking & Standby Reroute (`src/scenes/scene09.js`, `index.html`)
- Map stage gracefully dims out; smartphone returns to stage center-right (`x: 948, y: 81`).
- Screen crossfades to `screen-tracking` and floating ETA chip scales in above the phone ("ETA: 8 mins away").
- Caption S9a ("Follow the journey." / "See your donor's way to you on the map.") fades in and out.
- Simulated delivery obstacle: alert ring flashes red around phone, screen crossfades to `screen-standby`.
- Standby butterflies activate; Standby 1 takes over the delivery route and reaches the phone.
- Caption S9b ("Problem on the way?" / "A standby donor is alerted right away.") fades in and out.
- Marker comment attached at conclusion: `// PHASE 5 ENTRY: recovery scene`.

### 6. QA & Visual Acceptance
- Captured 11 full-viewport screenshots across the timeline (`0%, 10%, 20%, 30%, 40%, 50%, 60%, 70%, 80%, 90%, 100%`) into `docs/qa/bff773d/`.
- All scenes verified: zero console errors, zero 404s (favicon request handled), zero clamp warnings in debug HUD overlay.
- `npm run build` passes with 0 errors.

