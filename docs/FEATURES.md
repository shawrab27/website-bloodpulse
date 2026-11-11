# Features & Narrative Storyboard — BloodPulse Website

## 1. Feature Narrative Overview
The BloodPulse marketing site presents an emotional, visual-first narrative without instructional cards or dialogue (`docs/PRD.md#section-5`). Story scenes demonstrate community solidarity and algorithmic blood dispatch in Bangladesh through symbolic vector animation.

---

## 2. Implemented Story Scenes (Scenes 1–9)
All scenes implement the `initSceneXX(timeline)` contract (`AGENTS.md`) across a 950vh scroll budget (`src/config/pacing.js`, commit `080118f`):
- **Scene 01: Peaceful Normalcy (`src/scenes/scene01.js`, commit `5a32efb`)**: Butterfly 1 idle hovering at `(960, 320)`, brand mark, and initial CTAs fading on scroll.
- **Scene 02: Sudden Trauma (`src/scenes/scene02.js`, commits `57014bd`, `d1fb33f`)**: Dark maroon ambulance rushes from left; contact beat at `(820, 790)` with 100px overlap, 10 directional feather particles (`#impact-particles`), and camera shake $\le 6\text{px}$.
- **Scene 03: The Aftermath (`src/scenes/scene03.js`, commit `3b8f706`)**: Ambulance exits right; Butterfly 1 rests grounded at `(safe.left + 180, GROUND_Y - 47)` at `86 deg` with folded hindwings and contact shadow `#b1-injured-shadow`.
- **Scene 04: Witness Arrival (`src/scenes/scene04.js`, commit `4ce2094`)**: Butterfly 2 enters from left edge `(-120, 720)`, hovers near Butterfly 1 in distress with $-25^\circ$ tilt.
- **Scene 05: Digital Lifeline (`src/scenes/scene05.js`, commit `ee8551e`)**: Smartphone chassis elevates to center-right (`x: 948, y: 110`), illuminating authentic `src/assets/screens/screen-bloodhub.webp`.
- **Scene 06: Distress Signal (`src/scenes/scene06.js`, commit `080118f`)**: Butterfly 2 triggers "Search for Donor" and "Request to All" with radiating canvas broadcast rings.
- **Scene 07: Nationwide Beacon (`src/scenes/scene07.js`, commit `080118f`)**: Bangladesh map reveals with Dhaka hub concentric pulse; 8 blood-group tagged donor butterflies respond across divisions.
- **Scene 08: Algorithmic Match (`src/scenes/scene08.js`, commit `080118f`)**: Compatible B+ donor illuminates with emerald halo; travel trajectory traces toward Dhaka.
- **Scene 09: Live Tracking (`src/scenes/scene09.js`, commit `080118f`)**: Smartphone shows live donor route tracking converging to emergency delivery. Standby donor is retained strictly as an authentic app feature showcase, not a story scene.

---

## 3. Planned Story Scenes (Scenes 10–12, Track A)
- **Scene 10: Revival & Flight** (`src/scenes/scene10.js` PLANNED, owner: Track A): Crimson life pulse heals Butterfly 1; both butterflies take flight together.
- **Scene 11: Flutter App Tour** (`src/scenes/scene11.js` PLANNED, owner: Track A): Deep tour of app sections (7 feature rows confirmed in Track B `features.js`: Feed, Blood Hub, Health Hub, Community, PulseAI, Profile, Standby Donor; Scene 11 screen scope `TODO_CONFIRM`) in phone chassis.
- **Scene 12: Collective Resonance** (`src/scenes/scene12.js` PLANNED, owner: Track A): 50+ butterfly particle swarm converges into central BloodPulse brand logo, revealing download band and footer.

---

## 4. Authentic Screen Showcase (`src/config/screens.js`, commit `7b0ee69`)
The mobile chassis showcases authentic Flutter app screens (`SCREENS` config):
- `bloodhub`, `donors`, `tracking`, `standby`, `feed`, `healthhub`, `community`, `pulseai`, `profile`, `poster`.
- Automated release gatekeeper (`tools/check-release.mjs`) verifies real assets prior to deployment.

---

## 5. References
- For requirements catalog, see [PRD.md](file:///docs/PRD.md).
- For phase deliverables, see [PHASES.md](file:///docs/PHASES.md).
