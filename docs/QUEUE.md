# BloodPulse Master UI Queue (`master-ui`)

Branch: `master-ui` (backup tag: `backup-before-master-ui` at `f84f217`).
Rule: One phase at a time; verify with screenshots before ticking `[x]`. Do not push or merge to `main`.

## Priority order
1. Master UI prompt + OVERRIDE (butterfly story later; build `home.html`; do not touch `index.html` or story files)
2. Newest docs (`docs/DATA_AND_API.md`, `docs/DECISIONS.md`, `docs/rules/*`)
3. Design reference (`docs/design-ref/` PNG + HTML)
4. Older docs

## Phases
- [ ] **P0** — Docs & setup: `docs/QUEUE.md`, `docs/UI-RULES.md`, backup tag, `master-ui` branch
- [ ] **P1** — Shared layout & system: tokens (`1440` frame / `1200` content, `64px` section gap, `24px` card gap, no text `<16px` desktop, soft blue success), `TopBar` (liquid pill, nav icons, search expand ready), `Footer` (`Open web app` + `Get the app` opens webApp while Play Store unpublished), `PageHero` (H1 gradient + red drop on first `i`), `Button` (press feedback + arrow slide + right-to-left fill on Done/Confirm/Details), `Field`/`Card`/`Tabs`, dismissable join bar (half-page scroll or 2nd visit, hidden 7 days), `FEATURE_FLAGS.donorForm = false`
- [ ] **P2** — Home (`home.html`, `ROUTES.home = './home.html'`): Hero from `r01_home_main_screen_desktop`, static `"Our features"` section from `r10_home_sections_our_features_desktop` (no butterfly story, no fake screenshots, no Coming soon), donor stats strip (real API or `0`), partner strips (`r10_home_sections_partners_desktop`), join bar + footer (`r10_home_sections_join_bar_and_footer_desktop`), light/dark & EN/BN
- [ ] **P3** — Donor flow: `give.html` (plus R02 normal donor form UI built behind `FEATURE_FLAGS.donorForm = false`, zero backend submit), `thalassemia.html`, `dengue.html` (exact hero restore: warm peach, amber drop, faint mosquito line art, 3 glass fact cards)
- [ ] **P4** — Health Hub & sub-pages: `health.html` (calculators, accessories, blood science, compatibility, donation guide, resources, recovery/aftercare, AI analysis card with glowing red gradient border)
- [ ] **P5** — Near You & maps: `near-you.html` (inline lazy 64-district map, donor search, communities, campaigns, hospitals preview, 4-step How it works), `district-map.html`, `hospital.html`
- [ ] **P6** — Tools: `poster.html`, `family-shield.html`, `pulseai.html` (red gradient glowing border, floating button never overlaps content)
- [ ] **P7** — Community & legal: `play.html`, `404.html` (round red blood drop running & jumping on ECG line, endless), `stories.html`, `safety.html`, `privacy.html`, `terms.html`
- [ ] **P8** — Release 2 UI shells (UI only, actions disabled `"Coming soon"`): `profile.html` (`r14_my_profile_signed_out_desktop`), Sign-in modal UI (`r16_sign_in_sign_in_modal_desktop`), Account menu panel (`r17_account_menu_panel_signed_out_desktop`) linked from TopBar profile button alongside text-size control
- [ ] **P9** — Animations (`src/shared/motion.js` + motion tokens in `src/styles/tokens.css`, honoring `prefers-reduced-motion`):
  - [ ] G2 Button press down/up (no delay on `"I need blood"`)
  - [ ] G3 Arrow buttons slide in arrow direction
  - [ ] G4 TopBar liquid red pill glides between items
  - [ ] G5 In-page tab pulse-shaped red underline
  - [ ] G6 Very light red smoke background (OFF on form, report, map pages)
  - [ ] G7 Glassmorphism dropdowns
  - [ ] G8 Theme toggle venom-like radial spread (View Transitions / clip-path fallback)
  - [ ] G9/G10 Upload progress + tick & 4–5s draining Undo glass bar utility
  - [ ] G11 Done/Confirm/Details right-to-left red fill
  - [ ] G12 Search icon expands to bar
  - [ ] G13 Count-up numbers (no glitch)
  - [ ] G15 Nav icon micro-motion
  - [ ] Scroll reveal & footer word slide-in
  - [ ] Home intro (first visit only, 1–2s, tap to skip)
  - [ ] Partner strips marquee moving opposite directions
  - [ ] PulseAI logo heartbeat
  - [ ] Dengue amber drop gentle float; eligibility blood drop fill
  - [ ] Donor card liquid fill (select only)
  - [ ] Login modal demo heartbeat → fly to top bar (UI demo only)
  - [ ] 404 blood drop character running & jumping on heartbeat line (endless)
- [ ] **Final QA** — Side-by-side reference comparison at `1440` & `390`, plus `1920`, `1024`, `768`, `360`; light/dark; EN/BN; text size `90–130%`; links/buttons audit; screenshots under `docs/qa/master/`

## Later: story (SKIPPED per OVERRIDE — do not touch `index.html` or story files)
- P10: Story fixes (butterfly turns head-down when falling, stars at hit, remove all circles, clean phone screens, review unclear captions)
- P2 butterfly portion: Lazy butterfly scroll story inside Home `"Our features"`
- Butterfly animations: wings flap, arrival, scroll-driven trajectory, footer logo landing
- Floating PulseAI / story-overlay conflicts inside `index.html`

## Open questions (logged, not blocking)
1. **R1 vs R2 `"Get the app"`:** Master prompt says `"Get the app"` opens `EXTERNAL_LINKS.webApp` until Play Store is live (`playStoreLive: false`). Implemented via `src/config/links.js` (`getAppUrl()`).
2. **Real partner logos:** `/api/national-communities/` and `/api/medical-partners/` currently return `[]`. Partner strips on `home.html` use generic category labels / empty state without inventing fake partner names or logos.
3. **App links vs `Coming soon`:** Prompt restricts `"Coming soon"` to Release 2 (login, My Profile actions, XP/coins, story posting, Thalassemia/Dengue pledge, number check); all other app-feature actions link to `EXTERNAL_LINKS.webApp`. Note: `near-you-v2` had previously set `dengue`/`thalassemia`/`health`/`stories` to disabled `"Coming soon"` — restoring web app links on non-R2 buttons while keeping R2 actions (pledge, story post, login, profile, XP, number check) as `"Coming soon"`.
4. **Live tracking & standby:** Still not live in app (per earlier user instruction) — keep honest `"Coming soon"` badge on Near You How It Works steps 3 & 4 unless backend enables them.
5. **Local clubs upazila field & medical partners schema:** `/api/local-clubs/` and `/api/medical-partners/` return `[]` live; no fake fields invented.
6. **Donor counts on `home.html`:** Loaded from real `/api/public/stats/` (`registered_donors`, `districts_covered`), showing `0` / empty gracefully if offline.
7. **Font sizes on dense UI:** Enforcing min `16px` (`1rem`) for readable body/secondary text on desktop (`1440`), `14px` (`0.875rem`) minimum only for compact micro-badges/legal notes if required by layout; let's verify at `1440` & `390`.
8. **Red drop on first `"i"` in H1:** Check `docs/design-ref` Home & section H1s — implement cleanly via reusable helper (`renderStylizedH1`) for headings containing an `i` (EN only; Bangla keeps clean Anek Bangla ligatures).
