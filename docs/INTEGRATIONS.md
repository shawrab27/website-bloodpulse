# Integrations — BloodPulse Website

## External App & Store Links (`src/config/links.js`)
- **Web App**: `https://bloodpulse-283dc.web.app/` (`EXTERNAL_LINKS.webApp`)
- **Google Play**: `https://play.google.com/store/apps/details?id=com.bloodpulse.app` (`EXTERNAL_LINKS.playStore`)
- All external links open with `target="_blank" rel="noopener noreferrer"`.

## Backend & Database (`docs/DATA_AND_API.md`)
- **Shared Django Backend + Neon PostgreSQL**: Website and app share the same Django backend and Neon database. The browser talks only to public read-only Django API endpoints (never directly to Neon).
- **PulseAI (`docs/PULSEAI_BRIEF.md`)**: Uses a server-side adapter with a server-side API key and rate limit; never bundled in client JS.

## Bundled Runtime & Build Libraries (`package.json`)
- **Vite (`^8.3.6`)**: Dev server and production bundler.
- **GSAP (`^3.15.1`)**: ScrollTrigger and timeline animations (`src/engine/`).
- **Lenis (`^1.3.27`)**: Smooth scroll synced with GSAP (`src/engine/scroll.js`).
- **Sharp (`^0.35.5`, devDependency)**: Image conversion/QA utilities in `tools/`.
- **Self-hosted Fonts**: `public/fonts/` (`Anek Latin`, `Anek Bangla`, `Inter`); no external font CDNs.
