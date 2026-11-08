# Architecture Specification — BloodPulse Website

## 1. High-Level Architecture Overview
The BloodPulse marketing website is a standalone, purely client-side static application (`package.json`, `dist/`). It has no runtime server dependencies, no relational/document database, and no server-side execution (`docs/TRD.md`).

The architecture coordinates a continuous scroll-driven SVG canvas (`index.html#canvas-stage`) orchestrated by a global GSAP timeline (`src/engine/timeline.js`) with smooth scroll momentum provided by Lenis (`src/engine/scroll.js`).

```
                    ┌────────────────────────────┐
                    │  Lenis Smooth Scroll Engine │ (src/engine/scroll.js)
                    └──────────────┬─────────────┘
                                   │ scroll progress & velocity
                    ┌──────────────▼─────────────┐
                    │  GSAP Master Timeline (s1-s9) │ (src/engine/timeline.js)
                    └──────┬──────────────┬──────┘
                           │              │
          ┌────────────────▼────┐   ┌─────▼─────────────────┐
          │ Scene Modules (1-9) │   │ Wing Kinematics & HUD │
          │ (src/scenes/scene*.js) │   │ (src/engine/wings.js) │
          └─────────────────────┘   └───────────────────────┘
```

---

## 2. Coordinate System & Dynamic Layout
- **Design Space**: Immutable $1920 \times 1080$ virtual coordinate space (`viewBox="0 0 1920 1080"` in `index.html`), centered at `(960, 540)` (`docs/DESIGN.md`).
- **Dynamic Scale**: Stage scales via CSS cover transform `Math.max(vw / 1920, vh / 1080)` (`src/config/layout.js#L14-L24`, commit `8f5e728`).
- **Safe Area Rectangles**: `VISIBLE_RECT` and `SAFE_RECT` calculated dynamically in canvas units to prevent edge clipping (`src/config/layout.js#L27-L44`, commit `8b737f0`).
- **Keep-Out System**: `getKeepOutRects(vw, vh)` reserves interactive bounding boxes (e.g. `.floating-cta`), ensuring HTML captions remain $\ge 96\text{px}$ below the visible top edge (`src/config/layout.js#L46-L70`, commit `8b737f0`).

---

## 3. DOM & Layer Hierarchy (`src/styles/stage.css`)
Visual layers are structured in strict elevation order (`docs/DESIGN.md#section-1.3`):
1. **Background Canvas** (`#stage-viewport`): Multi-tone responsive gradients (Calm, Dusk `#5A1220 -> #35101A`, Peach, Siren, Spotlight, Vignette; commits `dc2cd56`, `fd0af4a`).
2. **Stage Canvas** (`#canvas-stage`): Pinned SVG element containing environment lines (ground at $y=900$), vehicles (`#ambulance`), butterflies (`#butterfly-1`, `#butterfly-2`), and Bangladesh map stage (`#map-stage`).
3. **Smartphone Chassis** (`#phone-frame-container`): 3D CSS perspective container (`perspective: 1200px`) embedding authentic Flutter WebP screens (`src/config/screens.js`, commit `7b0ee69`).
4. **HTML Captions Overlay** (`#captions-overlay`): Semantic subtitle pairs (`<h2>` + `<p>`) scrubbed on the timeline (`src/content/captions.js`).
5. **Interactive UI**: Fixed floating CTA `.floating-cta` (`index.html`).
6. **Telemetry HUD**: Debug HUD (`#debug-hud` in `src/engine/hud.js`) and choreo telemetry overlay (`#debug-telemetry-overlay` in `src/engine/wings.js`).

---

## 4. Animation & Kinematic Pipeline
- **Master Timeline**: Linear scrub driven by `ScrollTrigger.create({ trigger: '#scroll-container', scrub: 0.5 })` across a 950vh budget for Scenes 1-9 (`src/config/pacing.js`, commit `080118f`).
- **Scene Module Contract**: Modular scenes (`src/scenes/scene01.js` through `src/scenes/scene09.js`) export `initSceneXX(timeline)` and hook tweens to timeline labels (`s1`..`s9`).
- **Wing Velocity Coupling**: `gsap.ticker` continuously samples scroll velocity, lerping flap `timeScale` between 0.3 (idle) and 1.8 (peak) with power2.out return damping (`src/engine/wings.js`, commit `7c32f3f`).
- **Decoupled Heading Modes**: Physical heading clamp (`[-35, 35] deg`) decoupled from keyframed rotation: `FREE_FLIGHT`, `TUMBLE` (`[0, 180] deg`), and `INJURED` (`[70, 110] deg`, resting at `86 deg`) (`src/config/choreo.js`, commits `7c32f3f`, `3b8f706`).
- **Performance Contract**: Animations mutate strictly composited properties: `transform` (`x`, `y`, `scale`, `rotation`) and `opacity` (AGENTS.md, `docs/TRD.md#section-4`).

---

## 5. Specifications & Reference Links
- For detailed engineering requirements and contracts, see [TRD.md](file:///docs/TRD.md).
- For phase deliverables, see [PHASES.md](file:///docs/PHASES.md).
- For design tokens and storyboard, see [DESIGN.md](file:///docs/DESIGN.md).
