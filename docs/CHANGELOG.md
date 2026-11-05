# Changelog — BloodPulse Website

All notable changes to the BloodPulse website codebase are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.5.1] - Track A: TASK A.0 (Screen Placeholders & Asset Gatekeeper)
- **WebP Placeholders**: Converted 8 Stitch PNG screenshots to optimized WebP (`<= 200 KB`, width 585) in `src/assets/screens/placeholder/`.
- **Screens Resolver (`src/config/screens.js`)**: Single source of truth for all 10 app screens. Resolves to real screen in `src/assets/screens/screen-<name>.webp` if present, else placeholder with `isPlaceholder: true`.
- **PulseAI Screen**: Configured with labeled `TODO-ASSET` screen (`isPlaceholder: true`).
- **Blood Hub Screen**: Verified real production asset `screen-bloodhub.webp` (`isPlaceholder: false`).
- **Release Gatekeeper (`tools/check-release.mjs`)**: Added `npm run check:release` script to enforce that no placeholders or mock data strings reach release.
- **Debug Badge**: Dynamic `PLACEHOLDER` badge attached to phone container when `?debug=1`.

---

## [0.5.0] - STAGE A: Foundation v2 & Amendment 2
### Overrides & Architectural Upgrades
- **OVERRIDE: Caption System (`src/content/captions.js`)**:
  - Overrode the earlier "no text in story scenes" rule with semantic `<h2>` (max 6 words) + `<p>` (max 14 words) subtitles for scenes.
  - Implemented Amendment 2 exact approved copy block. Strictly eliminated exaggerated claims, speculative user counts, and "saved"/"within minutes" phrasing.
  - Positioned captions in the opposite frame half according to split-screen composition rules with WCAG AAA contrast (>= 7:1).
- **A1. Scroll Pacing (`src/config/pacing.js`)**:
  - Pacing budget tightened from 1200vh to 500vh for scenes 1-5 (S1: 100vh, S2: 90vh, S3: 90vh, S4: 100vh, S5: 120vh; ~40% reduction).
  - Eliminated holds > 10vh and dead zones > 15vh.
- **A2. Butterfly Heading Stability (`src/engine/wings.js`)**:
  - Heading angle derived strictly from tangent of base motion curve, excluding idle sway contamination.
  - Unwrapped angle delta, low-pass filter (0.08 lerp), hard clamped to +-35deg from upright (0deg).
  - Angular velocity clamped to max 90deg/s, smoothly blending to 0deg when moving slowly (< 20px/s) or stationary.
  - Injured butterfly 1 (Scene 3) preserves fixed ~90deg ground orientation without heading flips.
  - Added telemetry overlay on `?debug=1` tracking scroll %, heading angles, clamp status, and console warnings on clamp violation.
- **A3. Cinematic Scale & Composition**:
  - Butterfly upscaled to ~480px width (was ~260px).
  - Phone container upscaled to 918px height (85% of 1080 stage).
  - Street ground line at y=900 with visible road surface and dashed white lane markings.
- **A4. Depth Layers & 3D Perspective**:
  - 3 parallax layers: Far bokeh (0.2x speed), Midground road/props, Near subjects (1x speed), and Foreground out-of-focus shapes (1.4x speed).
  - Phone container given 3D CSS perspective (1200px), rotateY(-10deg) rotateX(4deg) easing to 0deg, dual layered drop-shadow, contact shadow ellipse, glass-gloss overlay, and bezel chamfer.
  - Butterfly contact shadow and 12 ambient blood-cell particles with GPU transform-only CSS drift.
- **A5. Two-Tone Full-Bleed Background**:
  - Pinned viewport background layers crossfaded via opacity: CALM (`135deg #FFF4F2 -> #F5B8BC`) and EMERGENCY (`135deg #3A0A14 -> #C30121`, Scenes 2-3).
  - Fades back to CALM in Scene 4 with a warm radial glow behind the phone in Scene 5.
  - Soft light halo behind butterfly on dark emergency background.
- **A7. Modern Boxy Ambulance Redraw (`src/assets/svg/ambulance.svg`)**:
  - Redrawn modern boxy van silhouette (720x277, 2.6:1 ratio, 5.4 KB).
  - White body (#FFF8F7), bold red stripe (#C30121), medical Star of Life / red cross, tinted patient/cab windows with gloss reflections.
  - Roof light bar with alternating blue/red blinking via opacity.
  - Wheels with hubs and lug nuts aligned to touch ground line at y=900 (ambulance y=623).
- **Amendment 2 Map Stub**:
  - Added `src/assets/svg/bangladesh.stub.svg`, `src/config/districts.stub.js`, and `docs/TODO-USER-MAP.md`. No synthetic map geometry invented.

---

## [Unreleased]
### Planned
- **Phase 4**: Implementation of Scene 06 through Scene 09 (national map, matching, standby fail-safe).
- **Phase 5**: Implementation of Scene 10 (revival) and Scene 11 (19 Flutter app screens & 6 features).
- **Phase 6**: Implementation of Scene 12 (swarm convergence, logo lockup, footer CTAs).
- **Phase 7**: Responsive tablet and mobile layouts, strict node capping, reduced-motion audit.
- **Phase 8**: Production performance audit, cross-browser verification, and Nginx deployment pipeline.

---

## [0.4.5] - AMENDMENT 1: Real App Source of Truth Alignment
### Added
- **Features Data Source (`src/content/features.js`)**:
  - Authored the six core app features (Feed, Blood Hub, Health Hub, Community, PulseAI, Profile) with 3-4 bullets each matching the authentic Flutter app architecture.
  - Marked PulseAI voice input and travel-fare estimate as `TODO_CONFIRM` (planned, not confirmed) and excluded them from rendering.
- **User Roles Module (`src/content/roles.js`)**:
  - Codified the three verified platform cards: "Donate & Request", "Only Request Blood", and "Community or Club".
  - Explicitly eliminated generic hospital/organization role definitions.
- **Safety & FAQ Claims (`src/content/safetyFaq.js`)**:
  - Restricted safety claims strictly to: limited pre-accept card info, hidden contact details until accept, one-time email code for emergencies, and fake-account detection.
  - Marked each claim `TODO_CONFIRM` and framed as "How it is designed to work".
  - Explicitly avoided defining blood donation intervals in days as medical guidance (`TODO_SOURCE`).
- **Download Configuration (`src/content/download.js`) & Index Update**:
  - Configured download action band to render only "Open Web App".
  - Marked Google Play and App Store buttons as `TODO_CONFIRM` and replaced active store buttons with disabled "Coming soon" chips.
- **Wording Standards (`src/content/wording.js`)**:
  - Enforced approved terminology ("Donations completed" and "Requests supported").
  - Strictly banned "Life saved" / "Successfully transfused" and hyperbolic user claims.
  - Standardized geographic scope to all 64 districts of Bangladesh without single university attribution.
- **Compatibility Matrix (`src/content/compatibility.js`)**:
  - Preserved clinical ABO/Rh compatibility matrix and selector definitions.

---

## [0.4.4] - Butterfly Art v3: Wing Path Refinement, 0.8 Flap Range & Natural Tilt
### Changed
- **Wing Path Update (`src/assets/svg/butterfly.svg` & `index.html`)**:
  - Replaced `<g id="fwR">` and `<g id="hwR">` paths with updated refined vector contours (3.08 KB).
  - Retained all `<defs>` gradients, `#body`, mirror `<use>` matrices, and `200 180` viewBox.
- **Flap Range Adjustment (`src/engine/wings.js`)**:
  - `scaleX` flap range adjusted from `1.0 -> 0.5` to `1.0 -> 0.8` for a fuller, broader wing stroke that never compresses excessively.
  - Hindwings flap delay retained at `0.08s` with `sine.inOut` easing around `svgOrigin: "100 100"`.
- **Natural Flap Tilt**:
  - Added synchronous dynamic tilt to forewings: right forewing rotates `-5deg` while left forewing rotates `+5deg` around `svgOrigin: "100 100"`.
  - Transform only; preserves smooth hinge alignment.
- **Preserved Invariants**:
  - Injured butterfly lying pose in Scene 3 (`rotation: 90deg`) and Scene 5 hover next to "Search for Donor" card verified.

---

## [0.4.3] - Butterfly Art v2: Flap Hinge Alignment & ViewBox 200x180
### Changed
- **Butterfly Art Swap (`src/assets/svg/butterfly.svg` & `index.html`)**:
  - Adopted user-supplied 4-wing vector art in compact 200x180 viewBox (< 3.2 KB).
  - Wing components defined in `<defs>` (`#fwR`, `#hwR`) and instanced with `<use>` and mirroring matrices (`matrix(-1 0 0 1 200 0)`), guaranteeing symmetric flap origin at $(100, 100)$.
  - Scaled to 300px wide in design space (`width="300" height="270" x="-150" y="-150"`).
- **Flap Targets & Range Tuning (`src/engine/wings.js` & `src/styles/stage.css`)**:
  - Animated targets: `#fw-L`, `#fw-R` (forewings) and `#hw-L`, `#hw-R` (hindwings).
  - Hindwings start $\sim 0.08\text{s}$ after forewings.
  - Flap amplitude updated: `scaleX` ranges from `1.0` down to `0.5` (preventing wings from looking thin or sliver-like).
  - Configured `transform-box: view-box; transform-origin: 100px 100px;` and GSAP `svgOrigin: "100 100"`, locking wing roots securely to the body without detachment.
- **Maintained Architectural Invariants**:
  - `#body` never scales.
  - Heading rotation remains strictly on the outer container wrapper.
  - Injured pose and Scene 5 hover position verified with new art.

---

## [0.4.2] - Visual Fix: Butterfly Art, Kinematic Heading Rule & Stage Full-Bleed
### Added
- **4-Wing Articulated Vector Butterfly Asset (`src/assets/svg/butterfly.svg`)**:
  - Re-engineered vector butterfly artwork (< 7 KB, viewBox `-150 -105 300 225`, ~300px wide in design space).
  - 4 distinct wings: large pointed forewings and smaller rounded hindwings with delicate swallowtail projections.
  - Colors: Crimson `#C30121` with radial gradients (`#wing-grad-left`, `#wing-grad-right`) transitioning from dark maroon `#8E0016` at wing roots to vivid outer red.
  - Anatomy: Maroon `#4A1A22` outlines and structural vein lines, submarginal edge light spots (`#FFF8F7`), slim segmented body with head, crimson eyes, and long curved antennae with clubbed ends.
- **Dynamic Heading Controller (`src/engine/wings.js`)**:
  - Butterfly rotation dynamically tracks direction of travel: computes heading from smoothed motion vector `(dx, dy)`.
  - Heading formula: `rotation = atan2(dy, dx) + 90deg`, clamped to $\pm 60^\circ$ from upright.
  - When moving downward (`dy > 0`), clamped within $\pm 60^\circ$ from straight down ($[120^\circ, 240^\circ]$), guaranteeing head always leads and never moves downward with head pointing up.
  - Blends smoothly back to resting orientation (`0deg` / `baseRotation`) when moving slowly or standing.
  - Implemented centrally in the butterfly controller so all butterflies adhere to it automatically.
- **Natural 4-Wing Flap Mechanics**:
  - `scaleX` flapping restricted to `1.0` to `0.35` (never near 0, no sliver artifacts), centered at body line hinge (`0px 0px`), eased with `sine.inOut`.
  - Hindwings flap with an aerodynamic $0.04\text{s}$ phase offset behind forewings.
- **Injured Kinematics**:
  - In Scene 3 aftermath, Butterfly 1 rests on the ground on its side (`rotation: 90deg`, between 80-100deg).
  - One wing is half-folded (`scaleX: 0.50`), and the other wing maintains faint, fragile spasms (`scaleX: 0.40` to `0.55`) at `0.10x` speed. Wings never freeze.
- **Full-Bleed Stage Background**:
  - HTML body, `#stage-viewport`, and SVG stage share the same vertical gradient (`linear-gradient(180deg, #FFF8F7 0%, #FBE9E7 100%)`).
  - Letterbox strips eliminated at any screen aspect ratio.
  - `#canvas-stage` and `#stage-svg` have `overflow: visible`, allowing ambulance to enter from $x < 0$ and exit to $x > 1920$ without clipping.
- **Curved S-Shaped Flight Paths**:
  - In Scene 1 to 2, replaced straight vertical descent with an organic S-shaped glide using `MotionPathPlugin`.
  - In Scene 4, Butterfly 2 swoops down from top along an organic curve with head leading.
- **Scene 5 Hover Constants**:
  - Butterfly 2 hovers next to the "Search for Donor" card outside the phone edge without overlapping the bezel.
  - Position exported as named constants: `SEARCH_DONOR_HOVER_X = 760`, `SEARCH_DONOR_HOVER_Y = 470`, `SEARCH_DONOR_ROTATION = 12`.

---

## [0.4.1] - Bug Fix: Autoplay on Prefers-Reduced-Motion & Reduced-Motion Polish
### Fixed
- **Timeline Autoplay Bug**:
  - Identified root cause in `src/engine/timeline.js`: ScrollTrigger was configured with `scrub: prefersReducedMotion ? false : true`. Setting `scrub: false` caused ScrollTrigger to default to `toggleActions: "play none none none"`, automatically playing the master timeline forward like a video when `prefers-reduced-motion: reduce` was active.
  - Resolved by enforcing `scrub: true` across all modes, guaranteeing 100% scroll-driven timeline scrub without autonomous playback.
- **Reduced Motion Behavior Tuning**:
  - In `src/scenes/scene02.js`, decoupled ambulance siren light pulsation from scroll scrub into a dedicated looping tween (`initSirenPulse`) pulsing at $\le 1$ cycle per second (0.6s) under reduced motion, avoiding rapid seizure-inducing flashing.
  - Softened impact tilt, removed dramatic shake, and reduced flash expansion during the accident scene under reduced motion.
  - Verified butterfly wings flap at a constant slow rate (`0.30x`) without scroll-velocity acceleration when reduced motion is preferred.
- **Autoplay Telemetry in Debug HUD**:
  - Added "Autoplay" status check to the Debug HUD (`#hud-autoplay`).
  - Reports `OK` if timeline progress remains unchanged for $\ge 2$ seconds while scroll velocity is zero; reports `FAIL` if progress changes autonomously without scroll input.
### Added
- **Vector Smartphone Chassis (`src/assets/svg/phone-frame.svg`)**:
  - Precision flat vector mockup (< 1.5 KB) with rounded body, dynamic island speaker notch, side button notches, and screen clip path.
- **Real App Screenshot Conversion**:
  - Converted `src/assets/img/screen-bloodhub.png` (1179x2556) to WebP (119 KB) at quality 85.
  - Floating PulseAI button circle sampled with card background color and painted over, leaving original PNG untouched.
- **Modular Scene 04 (`src/scenes/scene04.js`, label 's4')**:
  - Visual continuity from Scene 3 (empty street, Butterfly 1 injured in bottom-left).
  - Butterfly 2 (healthy witness) swoops down from top along an organic bezier path via `MotionPathPlugin`.
  - Butterfly 2 decelerates, hovers beside Butterfly 1, and tilts head in concern (`rotation: -30`).
  - WebP screenshot lazy-loaded when scroll approaches `s4`.
- **Modular Scene 05 (`src/scenes/scene05.js`, label 's5')**:
  - Smartphone frame elevates from below canvas to center-right (`x: 948, y: 110`, height 860px).
  - WebP screenshot displayed inside phone clipped by SVG screen rect, displaying real app UI (BloodPulse top bar, Search for Donor, Emergency Blood, Blood Campaigns).
  - Butterfly 2 takes flight in front of phone and hovers beside the "Search for Donor" card.
  - Named constants exported (`SEARCH_DONOR_HOVER_X = 930`, `SEARCH_DONOR_HOVER_Y = 510`) for precise adjustment.
  - Butterfly 1 remains visible on the ground in bottom-left.
- **Dual Butterfly Wing HUD Telemetry**:
  - Debug HUD updated to display both `Wing 1` (injured spasms at 0.10x) and `Wing 2` (velocity-coupled from 0.30x to 1.80x).

---

## [0.3.0] - Phase 2: Scenes 1 to 3 (Normalcy, Accident & Aftermath)
### Added
- **Vector Ambulance Asset (`src/assets/svg/ambulance.svg`)**:
  - High-contrast flat vector facing right with maroon body (`#4A1A22`), crimson stripe (`#C30121`), white star-of-life, windows, wheels, and red siren dome group (`#siren`) (< 3.5 KB).
- **Persistent Floating CTA**:
  - Fixed "Open Web App" pill anchored at top-right (`.floating-cta`), independent of timeline scroll scrub.
- **Modular Scene 01 (`src/scenes/scene01.js`, label 's1')**:
  - Butterfly 1 at canvas center `(960, 540)` in gentle idle flight.
  - Centered Georgia title "BloodPulse" and 3 download/action buttons near bottom.
  - Buttons and title fade out smoothly on initial scroll (`opacity: 0`).
  - Butterfly 1 begins descending toward street level as ground line appears.
- **Modular Scene 02 (`src/scenes/scene02.js`, label 's2')**:
  - Soft grey-pink street atmosphere with ground line at `y=900`.
  - Ambulance accelerates in from stage left (`x < 0`) with pulsing red siren light.
  - Collision at `s2+=0.65`: impact flash aura, butterfly tilts/rotates and gets pushed forward before falling to the ground.
- **Modular Scene 03 (`src/scenes/scene03.js`, label 's3')**:
  - Ambulance continues driving and exits off-stage to the right (`x > 1920`).
  - Butterfly 1 settles onto ground in bottom-left area (`x: 360, y: 885`), tilted, in 'injured' mode.
  - 'Injured' mode: slow weak spasms, wings NEVER fully stop, no scroll-speed boost.
  - Bidirectional scrub support: scrolling back past impact restores 'normal' flight.
  - Final frame of Scene 3 forms the exact calm street starting frame for Scene 4.

---

## [0.2.0] - Phase 1: Butterfly Kinematics & Wing Engine
### Added
- **Articulated Vector Butterfly Asset (`src/assets/svg/butterfly.svg`)**:
  - Precision vector model with crimson wings (`#C30121`), maroon body/thorax (`#4A1A22`), antennae, and wing accents (< 3 KB).
  - Independent left and right wing groups pivoted on central body axis (`0px 0px`).
- **Velocity-Coupled Wing Engine (`src/engine/wings.js`)**:
  - Single shared `gsap.ticker` callback driving all butterfly wing cycles.
  - Flapping animation using `scaleX` only (strictly transform, no filters/3D).
  - Velocity coupling using `lenis.velocity` as primary input with responsive lerp smoothing (`timeScale: 0.3` idle to `1.8` peak).
  - Smooth damping return to idle when scrolling stops (decay half-life ~0.2s).
  - State management (`normal` vs `injured` faint spasms).
  - Continuous gentle idle float (y & rotation drift, transform only).
- **Stage Integration & Test Scene**:
  - Mounted Butterfly 1 at canvas center `(960, 540)` in `index.html`.
  - Phase 1 test scene: Butterfly 1 moves slowly downward during first 10% of scroll.
  - Debug HUD telemetry: added live `Wings: X.XXx` timeScale readout.
  - Full respect for `prefers-reduced-motion` (locks at 0.3x without velocity acceleration).

---

## [0.1.0] - Phase 0: Project Setup & Core Scaffolding
### Added
- **Vite & Vanilla JS Core**: Modular development and static bundling setup.
- **GSAP & Lenis Integration**:
  - `src/engine/scroll.js`: Smooth scroll driven by Lenis and synchronized with GSAP ScrollTrigger ticker (`lagSmoothing(0)`).
  - `src/engine/timeline.js`: One global paused master timeline with 9 scene labels (`s1`..`s9`) scrubbed across 1200vh total height.
  - `src/engine/device.js`: Viewport letterbox scaling (`Math.min(vw/1920, vh/1080)`) and responsive breakpoints (`desktop`, `tablet`, `mobile`).
  - `src/engine/hud.js`: In-browser performance HUD toggled by key <kbd>D</kbd> displaying scroll progress, current label, real-time FPS, and velocity.
- **Design System Tokens (`tokens.css`)**:
  - Palette tokens: `--bg: #FFF8F7`, `--primary: #C30121`, `--maroon: #4A1A22`, `--grey: #B5B0AE`.
  - Typography: Georgia (headings) and Inter (body) with system fallbacks.
  - Spacing scale (`--space-3xs` through `--space-3xl`) and z-index scale.
- **Stage & Letterboxed Canvas (`stage.css`, `index.html`)**:
  - Pinned $1920 \times 1080$ design stage centered via CSS transform scale.
  - SVG stage configured with `viewBox="0 0 1920 1080"` for resolution-independent vector rendering.
- **Accessibility & Motion Guards**:
  - Automatic motion preference detection disabling smooth scroll and scrub when `prefers-reduced-motion` is active.
- **Project Documentation (`README.md`, `docs/`)**:
  - Comprehensive PRD, TRD, Design System, Performance Budgets, Security Architecture, Deployment Guide, Asset Registry, Phase Roadmap, and Testing Protocol.
