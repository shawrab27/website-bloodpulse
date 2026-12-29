# BloodPulse UI Rules (Updated Phase 1)

## Tokens & Components (single source of truth)
- Tokens: `src/styles/tokens.css` only (colors, type, spacing, motion). No raw hex in JS.
- Shared components: `TopBar.js`, `Footer.js`, `PageHero.js`, `Button.js`, `ui.js` (Card, Tabs, Field, Dropdown, Skeleton), `topSearch.js`, `motion.js`, `accountModal.js`, `requestPopup.js`, `joinBar.js`.
- Desktop frame `1440px`, content max `1200px` (`75rem`), section gap `64px`, card gap `24px`, topbar `72px` floating pill. Phone frame `390px` (also `360px`), topbar `56px` rounded `16px`.
- Fonts: `Anek Latin` (EN), `Anek Bangla` (BN, `letter-spacing: 0`). Official logo only: `src/assets/img/launcher_icon_transparent.png`.
- Bangla slogan: `"আজ আপনার দান, আজ ওদের প্রাণ।"`
- Success/info color: soft blue (`--bp-soft-blue`), never green.

## `"Coming soon"` Scope (strict)
- Allowed ONLY for: login, My Profile actions, XP/coins, story posting, Thalassemia/Dengue pledge, number check.
- PulseAI live-chat & report links go to `EXTERNAL_LINKS.webApp`.
- Footer `"Open web app"` always stays.

## Search & Security
- TopBar search: 1 icon with reserved space, expands to full bar (full-width on phone), `Esc`/outside click closes. Searches donors (area/district/division/campus/blood group — NEVER person name, phone, or email), areas, and clubs.
- API & user text rendered via `textContent` only — never `innerHTML`.

## Animations (EXACTLY A1–A16 — add none, change none)
A1 First-visit intro (1–2s, tap to skip) · A2 Hero staggered fade-in · A3 TopBar liquid red pill flow · A4 Nav icons micro-motion · A5 Profile panel grows from trigger + blurred page · A6 Theme smooth circle spread + sliding sun/moon toggle knob · A7 Soft red smoke + glowing PulseAI border · A8 Glass dropdowns + skeleton light sweep · A9 Button press (zero delay on `"I Need Blood"`) · A10 White card/large capsule red liquid click fill · A11 Arrow slide across button + heartbeat loader + Done/Confirm/Details RTL red fill · A12 PulseAI logo heartbeat + send arrow flies up-right · A13 Magnetic CTAs (desktop pointer only) · A14 Count-up numbers (4 in one row even on phone, scroll-triggered) · A15 In-page tab pulse underline + staggered scroll reveal · A16 Opposite partner marquees + footer words slide in.
Reduced motion: fade only, no sound-linked motion.
