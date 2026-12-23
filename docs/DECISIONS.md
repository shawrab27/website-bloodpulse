# Architectural & Product Decisions — BloodPulse Website

## Locked Product & Release Rules
- **Release 1 Scope**: Marketing site only; no sign-in, takes no blood requests.
- **Release 2 Scope**: Login, profile, XP, story posting, pledge.
- **Donor Eligibility**: Donor age `18–65`; donation interval `90 days` for everyone.
- **OTP Policy**: OTP is used only for forgot password and after a blood request is sent (inside the app).
- **Data Integrity**: No fake data in release.
- **Accessibility & Localization**: Support Light/Dark themes, EN/BN languages, viewport widths `360–1920`, and text size `90–130%`.
- **PulseAI**: Requires a server-side API key and rate limit; never place a key in the website.

## Technical Stack
- Vite, Vanilla JS, GSAP (with ScrollTrigger), and Lenis.
- No new dependencies without explicit user approval.
- Animations mutate only `transform` and `opacity` and respect `prefers-reduced-motion`.
