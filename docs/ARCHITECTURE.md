# Architecture Specification — BloodPulse Website

*(Absorbs `docs/TRD.md` and `docs/PERFORMANCE.md`)*

## 1. High-Level Architecture
The BloodPulse Release 1 website is a Vite + Vanilla JS + GSAP (ScrollTrigger) + Lenis web application that shares the app's **Django backend and Neon database** via public API endpoints (the browser never connects directly to the database), plus a small server-side component for PulseAI.

- **Scroll Engine (`src/engine/scroll.js`)**: Lenis smooth scroll synced with GSAP ScrollTrigger.
- **Master Timeline (`src/engine/timeline.js`)**: Coordinates scene modules (`src/scenes/scene*.js`) and wing kinematics (`src/engine/wings.js`).
- **Coordinate System (`src/config/layout.js`)**: $1920 \times 1080$ virtual design space (`viewBox="0 0 1920 1080"` in `index.html`) scaled dynamically with safe-area and keep-out rectangles.
- **Performance Contract**: Animate strictly `transform` and `opacity`; respect `prefers-reduced-motion`.

## 2. Performance Budgets
- **First Load Payload**: $< 3.0\text{ MB}$ (target $< 2.0\text{ MB}$).
- **Total JavaScript (Gzip)**: $< 150\text{ KB}$ (target $< 120\text{ KB}$).
- **Total CSS (Gzip)**: $< 20\text{ KB}$ (target $< 10\text{ KB}$).
- **Frame Rate**: $\ge 58\text{ fps}$ desktop (target $60\text{ fps}$); $\ge 30\text{ fps}$ low-end mobile.
- **Web Vitals**: LCP $< 2.5\text{ s}$, FID/INP $< 100\text{ ms}$, CLS $0.00$.
- **Node Caps**: Desktop ($\ge 1024\text{px}$) max 20 butterflies / 600 paths; Tablet ($600-1023\text{px}$) max 12 / 350; Mobile ($\le 599\text{px}$) max 8 / 200.

## 3. Server-Side Boundaries
- **Public API**: Browser talks only to public Django API endpoints (shared backend with the app; never directly to Neon). Donor search returns only opted-in (`is_searchable`) donors with public fields only; counts come from real records or `0`.
- **PulseAI**: Requires a small server side with a server-side API key and rate limit; never embed keys in client code. Endpoint/runtime details: TBD.
- **Release 1**: Marketing site only; no sign-in, no blood request submission.
- **Release 2**: Login, profile, XP, story posting, pledge (TBD).

## 4. References
- [PRD.md](file:///docs/PRD.md)
- [DESIGN.md](file:///docs/DESIGN.md)
- [PHASES.md](file:///docs/PHASES.md)
- [SECURITY.md](file:///docs/SECURITY.md)
- [TESTING.md](file:///docs/TESTING.md)
