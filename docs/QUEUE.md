# BloodPulse Master UI Queue (`master-ui`)

Branch: `master-ui` (backup tag: `backup-before-master-ui-p2` at `05c70e9`).
All earlier PASS ticks without fresh proof are reset below. **STOP after Phase 2.**

## Phases
- [x] **Phase 1 — Foundation**
  - [x] 1.1 Shared tokens & single components (TopBar, Footer, Hero, Button, Card, Tabs, Dropdown, Skeleton)
  - [x] 1.2 Policy fixes:
    - [x] PulseAI: live-chat & report `"Coming soon"` -> working `"Open web app"` links
    - [x] Near You: remove `"Coming soon"` badges on How it works 3 & 4; Upazila dropdown enabled with clean empty state
    - [x] Profile & Sign-in modal: remove `"Preview ... (UI demo)"` buttons & `"Release 2"` wording
    - [x] Footer `"Open web app"` stays
  - [x] 1.3 TopBar expanding search (donors, areas, clubs; typo-tolerant EN/BN; never name/phone/email)
  - [x] 1.4 Real QA script + updated `docs/UI-RULES.md`
- [x] **Phase 2A — 404 Page (`404.html`)**
  - [x] Remove Blood Drop Catcher completely
  - [x] Keep `"Page not found"`, two buttons, and ONE endless ECG runner game (eyes/hands/moving legs, jump on Tap/Click/Space/ArrowUp, drop coins, Web Audio plip + coin sound, mute remembered, speed ramps, miss falls -> tap restart, light/dark, mobile/desktop, pauses when hidden)
- [x] **Phase 2B — Home (`home.html` + TopBar + Footer; EXCLUDE `"Our Features"`, `index.html`, story files)**
  - [x] Element-by-element computed-style comparison vs ref HTML -> `docs/qa/home/gap.md`
  - [x] Hero background: `src/assets/svg/hero-story-6.svg`
  - [x] PulseAI glowing box; official logo only; real data; BN slogan `"আজ আপনার দান, আজ ওদের প্রাণ।"`
  - [x] Stats strip: 4 in one row on desktop AND phone
  - [x] Animations A1–A16 verified (reduced motion OFF & ON; before/mid/after frames)
  - [x] Side-by-side compare at `1440` & `390`, light, dark, Bangla; also `1920`, `1024`, `768`, `360`

## Later: story (excluded — do not touch `index.html`, story files, or `"Our Features"` butterfly)
- Butterfly story fixes (P10), lazy butterfly embed in `"Our Features"`, butterfly animations
