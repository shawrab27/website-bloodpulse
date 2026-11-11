# Implementation Roadmap & Phase Deliverables — BloodPulse Website

## Overview
Development is strictly partitioned into linear, verifiable phases. No subsequent phase begins until all acceptance criteria of the current phase are verified and committed.

```
[Phase 0: Project Setup] (DONE)
          │
          ▼
[Phase 1: Butterfly Engine & Kinematics] (DONE)
          │
          ▼
[Phase 2: Scenes 1-3 (Normalcy, Accident & Aftermath)] (DONE)
          │
          ▼
[Phase 3: Scenes 4-5 (Witness Arrival & Phone Elevation)] (DONE)
          │
          ▼
[Phase 4: Scenes 6-9 (Dispatch, Map Beacon, Match & Standby)]
          │
          ▼
[Phase 5: Scenes 10-11 (Revival & 7-Feature Tour)]
          │
          ▼
[Phase 6: Finale, Swarm Convergence & Footer CTA]
          │
          ▼
[Phase 7: Responsive Tablet, Mobile & Reduced Motion]
          │
          ▼
[Phase 8: Performance Audit, Cross-Browser QA & Deployment]
```

---

## Phase 0: Project Setup & Foundation
- **Status**: [x] Completed
- **Deliverables**:
  - [x] Vite Vanilla JS project initialization with GSAP and Lenis.
  - [x] Pinned $1920 \times 1080$ letterboxed stage with CSS scaling.
  - [x] 1200vh total scroll distance defined via `--scroll-height`.
  - [x] Core style tokens (`src/styles/tokens.css`, `src/styles/base.css`, `src/styles/stage.css`).
  - [x] Scroll engine (`src/engine/scroll.js`) with Lenis and GSAP ScrollTrigger sync.
  - [x] Master timeline (`src/engine/timeline.js`) with scene labels `s1`..`s9`.
  - [x] Debug HUD toggled with key <kbd>D</kbd> (progress, label, FPS, velocity).
  - [x] Git repository initialized, `.gitignore` set, first commit "phase 0".
- **Acceptance Criteria**:
  - `npm run build` generates valid `dist/` bundle without errors.

---

## Phase 1: Butterfly Kinematics & Wing Engine
- **Status**: [x] Completed
- **Deliverables**:
  - [x] Implement `src/engine/wings.js` velocity controller with shared GSAP ticker and lerp smoothing.
  - [x] Author articulated vector butterfly component in `src/assets/svg/butterfly.svg`.
  - [x] Integrate `lenis.velocity` coupling to scale wing flap frequency (`timeScale: 0.3` idle to `1.8` peak).
  - [x] Implement smooth return damping when scroll velocity returns to zero.
  - [x] Implement gentle idle float (small y and rotation drift, transform only).
  - [x] Implement Phase 1 test scene: butterfly 1 moves slowly downward during first 10% of scroll.
  - [x] Display wing timeScale telemetry in Debug HUD (toggle with key 'D').
- **Acceptance Criteria**:
  - Wings continuously flap at 0.3 timeScale when static.
  - Fast scroll elevates wing speed up to 1.8 timeScale smoothly.
  - Wings never come to a full stop.

---

## Phase 2: Scenes 1–3 (Normalcy, Accident & Aftermath)
- **Status**: [x] Completed
- **Deliverables**:
  - [x] Vector ambulance asset (`src/assets/svg/ambulance.svg`, < 6 KB) with maroon body, red stripe, white star of life, windows, wheels, and red `#siren` group.
  - [x] Persistent top-right floating "Open Web App" CTA button outside the timeline.
  - [x] `src/scenes/scene01.js`: Butterfly 1 idle center flight, logo, and 3 buttons near bottom fading out on scroll.
  - [x] `src/scenes/scene02.js`: Butterfly 1 descends, ambulance rushes from left with siren pulsing, strikes butterfly (tilt + forward shove + downward tumble).
  - [x] `src/scenes/scene03.js`: Ambulance exits off-stage to the right, Butterfly 1 settles onto ground in bottom-left area, tilted, in 'injured' mode (faint weak spasms).
  - [x] Bidirectional scrubbing support for butterfly state transitions (normal vs injured).
- **Acceptance Criteria**:
  - Seamless continuity: Scene 1 seamlessly transitions to Scene 2 collision; Scene 2 cleanly hands off to Scene 3.
  - Zero text or dialogue in narrative animations.
  - Butterfly 1 remains visible on the ground in bottom-left area at the end of Scene 3.
  - Build passes cleanly with zero errors.

---

## Phase 3: Scenes 4–5 (Witness Arrival & The Digital Lifeline)
- **Status**: [x] Completed
- **Deliverables**:
  - [x] Vector smartphone chassis (`src/assets/svg/phone-frame.svg`, < 1.5 KB) with rounded frame, screen clip path, and dynamic island notch.
  - [x] Converted real app screenshot `src/assets/img/screen-bloodhub.png` to WebP (119 KB) with PulseAI button paint-over preserving card background and original PNG.
  - [x] `src/scenes/scene04.js`: Butterfly 2 enters from TOP of stage along curved bezier path (MotionPathPlugin), hovers close to Butterfly 1, and tilts head in concern.
  - [x] `src/scenes/scene05.js`: Smartphone rises from below stage to center-right (`x=948, y=110`), Butterfly 2 ascends in front of phone to hover next to "Search for Donor" card (`SEARCH_DONOR_HOVER_X = 930`, `SEARCH_DONOR_HOVER_Y = 510`).
  - [x] Lazy-load WebP screenshot only when scroll approaches Scene 4.
  - [x] Debug HUD displays live wing speeds for both Butterfly 1 (injured) and Butterfly 2 (healthy witness).
- **Acceptance Criteria**:
  - Seamless visual continuity across Scene 3 -> Scene 4 -> Scene 5.
  - Butterfly 1 stays in place at (360, 885) and remains fully visible while phone elevates on center-right.
  - Animate strictly transform and opacity.
  - Build passes cleanly with zero errors.

---

## Stage A: Foundation v2 (Pacing, Heading, Scale, Depth, Background & Captions)
- **Status**: [x] Completed
- **Deliverables**:
  - [x] **A1. Pacing (`src/config/pacing.js`)**: Total scroll height 500vh for Scenes 1-5 (S1: 100vh, S2: 90vh, S3: 90vh, S4: 100vh, S5: 120vh; ~40% reduction). No holds > 10vh, no dead zones > 15vh.
  - [x] **A2. Butterfly Heading Stability (`src/engine/wings.js`)**: Heading angle derived from base curve tangent only (idle sway excluded). Unwrapped angle delta, low-pass filter (0.08 lerp), hard clamp to +-35deg from upright (0deg), max angular speed 90deg/s, blending to 0deg when < 20px/s or stopped. Forewing +-5deg tilt on wing groups only. Telemetry HUD on `?debug=1`.
  - [x] **A3. Scale & Composition**: Butterfly ~480px width, phone container 918px height (85% of 1080 stage), ambulance ~720px length (2.6:1 ratio), ground line at y=900 with visible road surface and dashed white lane markings. Split-screen framing rule.
  - [x] **A4. Depth Layers & 3D Perspective**: 3 parallax layers (far 0.2x speed, midground props, near 1x speed, foreground 1.4x speed), phone 3D perspective (1200px, -10deg/4deg tilt), contact shadow ellipse, glass-gloss overlay, bezel chamfer, butterfly contact shadow, 12 ambient blood-cell particles with GPU transform drift.
  - [x] **A5. Two-Tone Full-Bleed Background**: Pinned CALM (`135deg #FFF4F2 -> #F5B8BC`) and EMERGENCY (`135deg #3A0A14 -> #C30121`, Scenes 2-3) crossfading via opacity. Fades back to CALM in Scene 4 with warm radial glow behind phone in Scene 5. Soft light halo behind butterfly on dark.
  - [x] **A6. Captions System (`src/content/captions.js`)**: Semantic HTML subtitles (`<h2>` max 6 words + `<p>` max 14 words), opposite frame half, WCAG AAA contrast >= 7:1.
  - [x] **A7. Modern Boxy Ambulance Redraw (`src/assets/svg/ambulance.svg`)**: 720x277 silhouette (2.6:1 ratio, 5.4 KB), white body, red stripe & Star of Life cross, roof light bar with alternating blue/red blinking via opacity, wheels touching y=900.
  - [x] **Real Bangladesh Map Delivery**: Real Bangladesh map files were delivered on branch `track-c-map-assets` (`e9b36e8..f4bbdc3`) and squash-merged into branch `phase-4-scenes-6-9` as `eae7a32` (`src/assets/geo/districts.svg`, `bangladesh.svg`, `src/config/districts.js`; PLANNED, owner: Track C, not merged into `track-d-docs`). Replaced `bangladesh.stub.svg`.
- **Acceptance Criteria**:
  - `npm run build` passes cleanly with 0 errors.
  - Full screenshot suite captured at 0%, 10%, 20%, ..., 100% into `docs/qa/b522f0c/`.

---

## Phase 4: Scenes 6–9 (Dispatch, Map Beacon, Match & Delivery Tracking)
- **Status**: [ ] Pending
- **Deliverables**:
  - [ ] `src/scenes/scene06.js`: Butterfly 2 taps "Search for Donor" and triggers "Request to All" floating action button.
  - [ ] `src/scenes/scene07.js`: Stylized vector map of Bangladesh unfolds; multiple small butterfly nodes labeled with blood types (A+, B+, O+, AB+) flare to life across districts.
  - [ ] `src/scenes/scene08.js`: Candidate matching sequence; matching donor beacon illuminates brightly while peripheral beacons soften/blur.
  - [ ] `src/scenes/scene09.js`: Live donor transit tracking; incoming donor butterfly flies toward emergency location. (Note: Standby donor is retained strictly as an authentic Flutter app feature, not a story scene).
- **Acceptance Criteria**:
  - Map coordinates accurately reflect geographic proportions of Bangladesh.
  - Matching transition clearly distinguishes the primary donor route.

---

## Phase 5: Scenes 10–11 (Revival & 7-Feature Ecosystem Tour)
- **Status**: [ ] Pending
- **Deliverables**:
  - [ ] `src/scenes/scene10.js` (PLANNED, owner: Track A): Transfusion energy stream links to Butterfly 1; Butterfly 1 regains vibrant red hue, recovers, and takes flight beside Butterfly 2.
  - [ ] `src/scenes/scene11.js` (PLANNED, owner: Track A): Phone returns to focus; Butterfly 2 conducts deep tour of 7 feature rows (confirmed by Track B `features.js`; Scene 11 screen count `TODO_CONFIRM`):
    1. Feed (with community collage photos).
    2. Blood Hub.
    3. Health Hub (morphing between AI Report, Calculators, Accessories, Recovery, and Guide).
    4. Community.
    5. PulseAI (question prompt, voice interaction, hospital route and cost estimate).
    6. Profile.
    7. Standby Donor (confirmed app feature in Track B `features.js`, not part of story; Scene 11 inclusion `TODO_CONFIRM`).
    - "Create Poster" appears in transitional gaps.
- **Acceptance Criteria**:
  - All 19 WebP app screenshots render crisply inside phone viewport without distortion.
  - Morph transitions between Health Hub sub-features execute smoothly without visual pops.

---

## Phase 6: Finale, Swarm Convergence & Footer
- **Status**: [ ] Pending
- **Deliverables**:
  - [ ] `src/scenes/scene12.js` (PLANNED, owner: Track A): Butterfly swarm converges from edges into central BloodPulse official logomark.
  - [ ] Final call-to-action cluster (Open Web App, Google Play, App Store).
  - [ ] Clean institutional footer with copyright, links, and emergency helpline.
- **Acceptance Criteria**:
  - Particle convergence completes cleanly into the vector logo mark.
  - All CTA links point to valid destination URLs with `target="_blank"` and `rel="noopener noreferrer"`.

---

## Phase 7: Responsive Tablet, Mobile & Reduced Motion
- **Status**: [ ] Pending
- **Deliverables**:
  - [ ] Implement responsive layouts inside `src/engine/device.js` for Tablet (`600-1023px`) and Mobile (`<600px`).
  - [ ] Node budget capping enforced (Desktop: 20, Tablet: 12, Mobile: 8).
  - [ ] Full verification of `prefers-reduced-motion` compliance.
- **Acceptance Criteria**:
  - Smooth user experience on mobile touch viewports without horizontal clipping.
  - Zero motion sickness or scrubbing jumps when reduced motion is requested.

---

## Phase 8: Performance Audit, Cross-Browser QA & Deployment
- **Status**: [ ] Pending
- **Deliverables**:
  - [ ] Final Lighthouse audit ($>95$ across Performance and Accessibility).
  - [ ] Cross-browser validation across Chrome, Edge, Safari, Firefox.
  - [ ] Production build and Nginx deployment script configuration.
- **Acceptance Criteria**:
  - First load bundle $< 3.0\text{ MB}$; JavaScript $< 150\text{ KB}$ gzipped.
  - Stable $60\text{ fps}$ desktop performance during full scrub.
