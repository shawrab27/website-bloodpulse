# Changelog — BloodPulse Website

All notable changes to the BloodPulse website codebase are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]
### Added / Changed
- **Release fix (`release-fix`, merged after `step4-fix` and `phase6-fix`)**:
  - Merged `step4-fix` (`51cd5ba`): fixed DOM XSS on `poster.js` and `family-shield.js`, added canvas PNG poster export, PNG Web Share fallback, `1080×1920` lock-screen wallpaper + wallet card PNG downloads, and EN/BN translations (`i18nStep4.js`).
  - Merged `phase6-fix` (`50ee45e`): added EN/BN (`i18nPhase6.js`), fixed `play.html` links/quiz + `.bp-btn[hidden]`, fixed `404.html` listener cleanup/pause/game-over/drag/360px controls, removed dead `stories.html` filters/fake KPIs, fixed `safety.html` Rule 2 + `999`/`16263`, removed `(is_searchable)` leak on `privacy.html`, linked Privacy/Safety on `terms.html`.
  - Extracted shared `createNumberedAccordion` into `src/shared/ui.js` (used by `privacy.js` & `terms.js`).
  - Switched Phase 6 breadcrumbs and `404.html` home button to `ROUTES.home` and `commonHome` (removed duplicate `p6Home`).
  - Removed `"pending legal/doctor review"` / `"draft"` internal wording from user-facing Privacy & Terms copy (EN+BN) and removed unverified `14-day` interval text from Terms.
- **Open items (docs only — not shown in UI)**:
  - Missing backend endpoint: `GET /api/campus-communities/` returns `404` (`204ms`, live check on `https://bloodpulse-backend.onrender.com`); Near You Campus tab shows a `"Coming soon"` state until the endpoint exists.
  - Official DPO/privacy email and standalone web deletion request form (`privacy.html`).
  - Final legal effective dates for `privacy.html` and `terms.html`.
  - Doctor review of donation eligibility values (`18–65`, `90 days`) and Dengue/apheresis text.
  - Real app screenshots replacing 8 placeholder entries in `src/config/screens.js` (story).
  - Play Store listing (`playStoreLive: false` in `src/config/links.js`).
- **Phase 1: Common layout (`phase-1-layout-polish`)**:
  - Updated `docs/rules/DESIGN_SYSTEM.md` (Desktop H1 64px, Phone H1 40px two lines at 360/390, Phone TopBar 56px/16px radius, 44x44 tap targets).
  - Home H1: solid line 1 (`#4A1A22` light / `#F5EEEE` dark) and gradient line 2 (`#7A0C20`->`#C4001D` light / `#FFFFFF`->`#FFB3BD` dark) in EN and BN.
  - TopBar: borderless language and theme buttons with 44x44 tap areas, dark logo backdrop, and mobile 360/390 fit across 90%–130% text sizes.
  - Footer: 2px maroon top border, locked slogan, both trust badges, no social icons, footer language button, `Get the app` then `Open web app`.

### Planned
- **Phase 2**: Home + butterfly (shared TopBar/Footer on `index.html`, `src/features/story`, clickable story features, phone layout, scenes 10–12).
- **Phase 3**: Give, Thalassemia, Dengue, Health.
- **Phase 4**: Near You, District map, Hospital.
- **Phase 5**: Poster, Family shield, PulseAI.
- **Phase 6**: Play, 404 game, Stories, Safety, Privacy, Terms.
- **Animation & Release Check**: Per-page animation (`docs/ANIMATIONS.md`) and `docs/rules/QUALITY_GATE.md` + `npm run check:release`.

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

## [docs-r1] - Phase 0 Docs Consolidation
- Consolidated documentation to one source per topic (`AGENTS.md`, `README.md`, `docs/PRD.md`, `DESIGN.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `SECURITY.md`, `TESTING.md`, `PHASES.md`, `DECISIONS.md`, `DEPLOYMENT.md`, `ASSETS.md`, `CHANGELOG.md`).
- Absorbed `docs/TRD.md` into `docs/ARCHITECTURE.md`; removed duplicate/outdated docs (`TRD.md`, `deploy.md`, `ATTRIBUTION.md`, `PERFORMANCE.md`, `TODO-USER-MAP.md`, `changelog/track-a.md`, `changelog/track-c.md`).
- Applied locked facts and Phase 0–6 + Release Check acceptance criteria.

## [phase-1-common-layout] - Phase 1 Common Layout
- Added Light/Dark theme tokens, self-hosted `Anek Latin` & `Anek Bangla` woff2 fonts, and `90–130%` text size scaling in `src/styles/tokens.css` and `src/shared/`.
- Built `TopBar`, `Footer`, `PageShell`, `PageHero`, `Button`, `Card`, `i18n.js`, `theme.js`, `src/config/links.js`, and `layout-preview.html`.
- Fixed `KNOWN_ISSUES` #1 (`#webapp` -> `https://bloodpulse-283dc.web.app/`), #2 (dev-only QA harness & debug HUD), #6 (`Anek Latin` / `Anek Bangla`), and #7 (approved dark palette).

## [data-r1] - Accurate HDX COD-AB Map, Wording Fixes, Safety Rules & QA
- Added Safety rules and Tool rules sections to `AGENTS.md`.
- Replaced `src/assets/geo/bangladesh.svg`, `src/assets/geo/districts.svg`, and `src/config/districts.js` using official **HDX COD-AB Bangladesh (BBS / OCHA, updated 2026-12-18, CC BY 3.0 IGO)** via topology-preserving shared-arc simplification (`tools/build-bd-map.mjs`).
- Generated 64 lazy-loaded per-district upazila JSON files under `public/geo/districts/` (507 upazilas / city corporations, avg 19.3 KB, max 34.0 KB) and updated `tools/verify-bd-map.mjs` and `docs/ATTRIBUTION.md`.
- Updated `src/pages/district-map.js` with grey `"No public data"` styling, upazila drilldown (click, search, or `?district=`), theme-colored division chip, HDX COD-AB CC BY 3.0 IGO attribution, and `"Registered donors"` wording matching `registered_donors`.
- Fixed CSS `[hidden]` override on `.bp-map-status` / `.bp-map-back` and mobile drilldown toolbar spacing in `src/shared/pages.css`.
- Removed unproven `"Verified"` wording from `src/pages/near-you.js` and updated `src/pages/hospital.js` to state the directory is being added while empty.
- Verified read-only live API responses and captured 20 full-page QA screenshots under `docs/qa/data-r1/`.

## [data-r2] - Map UX Polish, Plain-English Copy, Hospital Empty State & Near You Steps
- District map (`src/pages/district-map.js`, `src/shared/pages.css`): no district selected on first load; selection shown with a distinct outline (never density-scale fill color) and lifted above sibling borders; dedicated map header and footer bars so Zoom/Reset and back button never overlap the map at 360/390/1366; tap-to-show area readout strip + zoom-based inline SVG labels on phones (`zoom >= 1.5`); 2-line wrapped SVG labels for long City Corporation names; plain-English wording (removed `"API"`, `"BBS boundaries"`, guessed `"at least 3"`, and unverified `"1–19"` range when no counts exist; kept required HDX COD-AB CC BY 3.0 IGO attribution).
- Real sub-district counts (`tools/build-bd-map.mjs`, `tools/verify-bd-map.mjs`, `src/config/districts.js`, `public/geo/districts/*.json`): computed `hasCityCorp`, `cityCorpCount`, and `upazilaOnlyCount` for all 64 districts (11 districts include 12 City Corporations; 507 local areas total). Map says `"areas"` for districts with City Corporations and `"upazilas"` for the other 53.
- Hospital page (`src/pages/hospital.js`): states `"directory is being added"` exactly once; hides search, mode tabs, sub-filters, and safety callout while empty (`.bp-seg-tabs[hidden]`, `.bp-section[hidden]`, `.bp-card[hidden]`), revealing them automatically when data exists.
- Near You (`src/pages/near-you.js`): removed `"Live tracking + standby"` from `"How BloodPulse works"`, renumbered steps 1–3, and kept it as a separate feature card with an `"Open in app"` button linking to `EXTERNAL_LINKS.webApp`.
- Verified with `tools/qa-data-r2.mjs`: 30 / 30 full-page QA checks and visual inspection passed across 360, 390, and 1366 in light and dark under `docs/qa/data-r2/`.
