# BloodPulse Master UI Queue (`master-ui`)

Branch: `master-ui` (backup tag: `backup-before-master-ui-p2` at `05c70e9`).
All earlier PASS ticks without fresh proof are reset below. **STOP after Phase 2.**

## Phases
- [ ] **Phase 1 — Foundation**
  - [ ] 1.1 Shared tokens & single components (TopBar, Footer, Hero, Button, Card, Tabs, Dropdown, Skeleton)
  - [ ] 1.2 Policy fixes:
    - [ ] PulseAI: live-chat & report `"Coming soon"` -> working `"Open web app"` links
    - [ ] Near You: remove `"Coming soon"` badges on How it works 3 & 4; Upazila dropdown enabled with clean empty state
    - [ ] Profile & Sign-in modal: remove `"Preview ... (UI demo)"` buttons & `"Release 2"` wording
    - [ ] Footer `"Open web app"` stays
  - [ ] 1.3 TopBar expanding search (donors, areas, clubs; typo-tolerant EN/BN; never name/phone/email)
  - [ ] 1.4 Real QA script + updated `docs/UI-RULES.md`
- [ ] **Phase 2A — 404 Page (`404.html`)**
  - [ ] Remove Blood Drop Catcher completely
  - [ ] Keep `"Page not found"`, two buttons, and ONE endless ECG runner game (eyes/hands/moving legs, jump on Tap/Click/Space/ArrowUp, drop coins, Web Audio plip + coin sound, mute remembered, speed ramps, miss falls -> tap restart, light/dark, mobile/desktop, pauses when hidden)
- [ ] **Phase 2B — Home (`home.html` + TopBar + Footer; EXCLUDE `"Our Features"`, `index.html`, story files)**
  - [ ] Element-by-element computed-style comparison vs ref HTML -> `docs/qa/home/gap.md`
  - [ ] Hero background: `src/assets/svg/hero-story-6.svg`
  - [ ] PulseAI glowing box; official logo only; real data; BN slogan `"আজ আপনার দান, আজ ওদের প্রাণ।"`
  - [ ] Stats strip: 4 in one row on desktop AND phone
  - [ ] Animations A1–A16 verified (reduced motion OFF & ON; before/mid/after frames)
  - [ ] Side-by-side compare at `1440` & `390`, light, dark, Bangla; also `1920`, `1024`, `768`, `360`

## Later: story (excluded — do not touch `index.html`, story files, or `"Our Features"` butterfly)
- Butterfly story fixes (P10), lazy butterfly embed in `"Our Features"`, butterfly animations
