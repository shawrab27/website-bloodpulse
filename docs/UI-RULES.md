# BloodPulse UI Rules (Updated Phase 1)

## Tokens & Components (single source of truth)
- Tokens: `src/styles/tokens.css` only (colors, type, spacing, motion). No raw hex in JS.
- Shared components: `TopBar.js`, `Footer.js`, `PageHero.js`, `Button.js`, `ui.js` (Card, Tabs, Field, Dropdown, Skeleton), `motion.js`, `accountModal.js`, `requestPopup.js`, `joinBar.js`, `demoData.js` (`DEMO_MODE` dev-only).
- Desktop frame `1440px`, content max `1200px` (`75rem`), section gap `64px`, card gap `24px`, topbar `72px` floating pill. Phone frame `390px` (also `360px`), topbar `56px` rounded `16px`.
- Fonts: `Anek Latin` (EN), `Anek Bangla` (BN, `letter-spacing: 0`). Official logo only: `src/assets/img/launcher_icon_transparent.png`.
- Bangla slogan: `"আজ আপনার দান, আজ ওদের প্রাণ।"`
- Success/info color: soft blue (`--bp-soft-blue`), never green.
- Donor registration (`R02`): full on-site form with mocked submit adapter (never calls production API).

## `"Coming soon"` Scope (strict)
- Allowed ONLY for: login, My Profile actions, XP/coins, story posting, Thalassemia/Dengue pledge, number check.
- PulseAI live-chat & report links go to `EXTERNAL_LINKS.webApp`.
- Footer `"Open web app"` always stays; footer uses reveal-from-underneath (static if taller than viewport or reduced motion).

## Search & Security
- No search in the TopBar; donor search lives inside Near You with expandable search bar.
- API & user text rendered via `textContent` only — never `innerHTML`.

## Animations (EXACTLY A1–A16 — add none, change none)
A1 First-visit intro (1–2s, tap to skip) · A2 Hero staggered fade-in · A3 TopBar liquid red pill flow · A4 Nav icons micro-motion · A5 Profile panel grows from trigger + blurred page · A6 Theme smooth circle spread + blood wave crest + sliding sun/moon toggle knob · A7 Soft red smoke + rotating conic PulseAI border · A8 Glass dropdowns + skeleton light sweep · A9 Button press (zero delay on `"I Need Blood"`) · A10 White button/card red liquid click fill · A11 Arrow slide across button + heartbeat loader + Done/Confirm/Details RTL red fill · A12 PulseAI logo heartbeat + send arrow flies up-right · A13 Magnetic CTAs (desktop pointer only) · A14 Count-up numbers on every viewport entry (4 in one row even on phone) · A15 Plain-text tab heartbeat underline + staggered scroll reveal · A16 Opposite partner marquees + reveal footer.
Reduced motion: fade only, no sound-linked motion.
