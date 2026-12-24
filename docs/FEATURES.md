# Features & Per-Feature Flow — BloodPulse Website

## Release 1 Rules
- Marketing site only: no sign-in, no blood request submission (`docs/DECISIONS.md`, `docs/DATA_AND_API.md`).
- Request and `Be a donor` actions open the web app (`https://bloodpulse-283dc.web.app/`) or Google Play (`https://play.google.com/store/apps/details?id=com.bloodpulse.app`).
- Unfinished features display `"Coming soon"` (`src/shared/Footer.js`, `src/config/links.js`).
- Light/Dark themes, EN/BN languages, and `90%–130%` text size are supported across `360–1920px` viewports.

## Feature Map (Phases 1–6)
1. **Shared Shell (`src/shared/`) — Phase 1**:
   - `TopBar.js`: Brand logo + wordmark, 4 navigation tabs (`Blood`, `Near You`, `Health`, `Stories`), borderless language (`EN`/`বাং`) and theme (light/dark) buttons, and person menu with text-size slider (`90%–130%`). Mobile (`<= 768px`) moves the 4 tabs to a fixed bottom bar.
   - `Footer.js`: 4 link columns (`Explore`, `Join us`, `Trust & Help`, `Legal`), locked slogan, `"No advance money. Ever."`, both trust badges (`Your phone is never public`, `Health info is guidance only`), language toggle, `Get the app`, and `Open web app`.
2. **Home + Butterfly Story (`index.html`, `src/scenes/scene01.js`–`scene09.js`) — Phase 2**:
   - Scroll-driven GSAP + Lenis `1920x1080` SVG story; clickable story features (5–6 s preview, then web-app login prompt); phone layout and scenes 10–12 planned.
3. **Give, Thalassemia, Dengue, Health — Phase 3**:
   - Donor eligibility (`18–65`, `90 days` interval) and health guidance flows (links to web app/app for submission).
4. **Near You, District Map, Hospital — Phase 4**:
   - Public donor search (only `is_searchable` opted-in donors; public fields only: `name`, `photo`, `blood group`, `district`, `tier`, `active`/`passive`) and 64-district map (`src/assets/geo/`, real counts or `0`).
5. **Poster, Family Shield, PulseAI — Phase 5**:
   - Poster maker, Family Shield info, and PulseAI (server-side API key + rate limit only).
6. **Play, 404 Game, Stories, Safety, Privacy, Terms — Phase 6**:
   - Educational games/quizzes, public stories, and trust/legal pages.
