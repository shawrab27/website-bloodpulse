# Architectural & Product Decisions — BloodPulse Website

## Locked Product & Release Rules
- **Release 1 Scope**: Marketing site only; no sign-in, takes no blood requests.
- **Release 2 Scope**: Login, profile, XP, story posting, pledge.
- **Donor Eligibility**: Donor age `18–65`; donation interval `90 days` for everyone.
- **OTP Policy**: OTP is used only for forgot password and after a blood request is sent (inside the app).
- **Data Integrity**: No fake data in release.
- **Accessibility & Localization**: Support Light/Dark themes, EN/BN languages, viewport widths `360–1920`, and text size `90–130%`.
- **PulseAI**: Requires a server-side API key and rate limit; never place a key in the website.

## Technical Stack & Design Decisions
- Vite, Vanilla JS, GSAP (with ScrollTrigger), and Lenis.
- No new dependencies without explicit user approval.
- Animations mutate only `transform` and `opacity` and respect `prefers-reduced-motion`.
- **Typography**: Headings use `Anek Latin`, Bangla uses `Anek Bangla` (`letter-spacing: 0`), body uses `Inter` / `Anek Bangla`; self-hosted `.woff2` files in `public/fonts/` (no CDN).
- **Theme Tokens**: Light keeps `--bg: #FFF8F7` and `--maroon: #4A1A22`. Dark uses `--bg: #140B0D`, `--surface-container: #1F1215`, `--surface-container-low: #190E10`, `--primary: #C30121` (filled buttons with `#FFFFFF`), `--primary-text: #FF5A6E` (red text/links on dark), `--primary-container: #4A0B15` / `#FFD6DA`, `--maroon: #3A0A14` / `#FDF3F3`, `--heading: #FFFFFF`, `--on-surface: #F3E8EA`, `--neutral-text: #C9B5B8`, `--outline: #8A6A6F`, `--outline-variant: #3D262A`.
