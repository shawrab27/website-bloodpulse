# BloodPulse Master UI Rules (`master-ui`)

Single concise reference for `master-ui`. Full background lives in `AGENTS.md`, `docs/DECISIONS.md`, `docs/rules/DESIGN_SYSTEM.md`, `docs/rules/UI_QUALITY.md`, `docs/ANIMATIONS.md`.

## Layout & Typography
- **Desktop design frame:** `1440px`, shared content max-width `1200px` (`75rem`), section gap `64px` (`4rem`), card gap `24px` (`1.5rem`).
- **Phone design frame:** `390px` (also `360px`), side padding `16px` (`1rem`), section gap `32px` (`2rem`), card gap `12px` (`0.75rem`).
- **Type scale:** `Anek Latin` (EN headings/body), `Anek Bangla` (BN, `letter-spacing: 0`). Desktop readable text ≥ `16px` (`1rem`); H1 uses fluid `clamp()`, line-height `1.1` EN / `1.3` BN.
- **Equal-height cards** in every grid row; identical `--topbar-to-h1-gap` across every page.
- **Official logo only:** `src/assets/img/launcher_icon_transparent.png`.
- **H1 treatment:** Brand gradient (`#7A0C20 → #C4001D` light, `#FFFFFF → #FFB3BD` dark) + optional red blood drop on first `i` (EN only, never on Bangla).
- **PulseAI glow:** Red gradient glowing border on PulseAI card/box in both light & dark; floating PulseAI button must never cover content.
- **Dengue hero:** Warm peach background, amber drop SVG/visual, faint mosquito line art, 3 glass fact cards.

## Colors & Tokens (`src/styles/tokens.css` only — no raw hex in components)
- Light: `--bg: #FFF8F7`, `--surface-container: #FFFFFF`, `--primary: #C30121`, `--maroon: #4A1A22`, `--heading: #1F1A1A`, `--body: #4A4343`, `--bp-soft-blue: #6FA8FF`.
- Dark: `--bg: #140B0D`, `--surface-container: #1F1215`, `--surface-container-low: #190E10`, `--primary: #C30121`, `--primary-text: #FF5A6E`, `--heading: #FFFFFF`, `--on-surface: #F3E8EA`, `--neutral-text: #C9B5B8`, `--outline-variant: #3D262A`.
- **Success/info:** Soft blue (`--bp-soft-blue` / `--bp-soft-blue-bg` / `--bp-soft-blue-ink`), never green.
- **Map density scale:** `--map-density-1..5` (monotonic in both light and dark; legend and fills share the exact same tokens).

## Product & Privacy Rules
- Release 1: no live sign-in, no blood request submission. `"I need blood"` / Request opens the popup (Web App / Get the App).
- `"Coming soon"` **only** for Release 2: login, My Profile actions, XP/coins, story posting, Thalassemia/Dengue pledge, number check (plus unshipped live tracking/standby note).
- `"Get the app"` routes to `EXTERNAL_LINKS.webApp` while `playStoreLive === false`. Footer `"Open web app"` always stays.
- Medical facts: donor age `18–65`, whole blood interval `90 days`. Never show fake names, fake stats, fake testimonials, emoji icons, AI-slop blobs, or developer notes.
- Security: never put user or API text into `innerHTML` (`textContent` only). Never touch `index.html`, story files, geo SVGs, backend, or app repo.

## Motion Rules (`src/shared/motion.js` + `src/styles/tokens.css`)
- Transform/opacity/clip-path only; fast (`150–250ms` UI, `250–500ms` sheets/modals); never `transition: all`; honor `prefers-reduced-motion`.
- Never delay emergency action (`"I need blood"`).
- Off on form/report/map pages: red smoke background.
- Feature flag: `FEATURE_FLAGS.donorForm = false` (R02 UI built, zero backend submit).
- Join bar: dismissable, appears after half-page scroll or 2nd visit, hidden 7 days via `localStorage`.
