# Master Asset Registry & Ownership — BloodPulse Website

## 1. Vector & SVG Artwork Assets

| Asset Name | Repository Path | Owner | Status | Type | Target Size | Notes |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Emergency Ambulance** | `src/assets/svg/ambulance.svg` | Track A | Ready | SVG | $< 12\text{ KB}$ | High-contrast vehicle with siren layer (`src/scenes/scene02.js`). |
| **Smartphone Chassis Mock** | `src/assets/svg/phone-frame.svg` | Track A | Ready | SVG | $< 15\text{ KB}$ | Modern bezel-less chassis (`src/scenes/scene05.js`). |
| **Bangladesh Vector Map** | `src/assets/geo/districts.svg`, `src/assets/geo/bangladesh.svg` (PLANNED, owner: Track C, commit `eae7a32` on branch `phase-4-scenes-6-9`, delivered on `track-c-map-assets` `e9b36e8..f4bbdc3`, not merged into `track-d-docs`) | Track C | Merged on phase-4 | SVG | $< 30\text{ KB}$ | Real map files delivered on `track-c-map-assets` and squash-merged into `phase-4-scenes-6-9` as `eae7a32`. Replaces stub. |
| **ECG Pulse Line** | `src/assets/svg/ecg-pulse.svg` (PLANNED, owner: Track A) | Track A | Pending | SVG | $< 4\text{ KB}$ | Vital heartbeat wave in transitions. |
| **BloodPulse Official Logo** | `src/assets/svg/logo-bloodpulse.svg` (PLANNED, owner: User/Product Owner) | User | Pending | SVG | $< 15\text{ KB}$ | Official logomark SVG file supply `TODO_CONFIRM` (Who: User / Product Owner; Blocks: Scene 1 & 12 vector logomark rendering). |
| **Store Badge: Google Play** | `src/assets/svg/badge-googleplay.svg` (PLANNED, owner: Track A) | Track A | Pending | SVG | $< 6\text{ KB}$ | Play Store download pill (currently inline in `index.html`). |
| **Store Badge: App Store** | `src/assets/svg/badge-appstore.svg` (PLANNED, owner: Track A) | Track A | Pending | SVG | $< 6\text{ KB}$ | App Store download pill (currently inline in `index.html`). |
| **Store Badge: Web App** | `src/assets/svg/badge-webapp.svg` (PLANNED, owner: Track A) | Track A | Pending | SVG | $< 4\text{ KB}$ | Web App crimson pill (currently inline in `index.html`). |
| **Poster Interlude Frame** | `src/assets/svg/poster-template.svg` (PLANNED, owner: Track A) | Track A | Pending | SVG | $< 10\text{ KB}$ | Emergency blood request poster mockup template `TODO_CONFIRM` (Who: User / Product Owner; Blocks: Scene 11 poster interlude). |

---

## 2. Phone Screens: Status & Architecture Decision

> [!CAUTION]
> **RELEASE BLOCKER**: The production build currently ships 8 placeholder `stitch-*.webp` files (donors, healthhub, poster, community, standby, tracking, profile, feed) and `screen-donors-CIpvhI8A.webp` (which is a real web-app screenshot containing test-account names: `Sarah Jenkins`, `Tanvir`, `Rahman Kabir`). None of these may ship to production. Status: **BLOCKER**.
> Evidence from `npm run build`:
> - `dist/assets/stitch-donors-CTE-l7ld.webp` (32.94 kB)
> - `dist/assets/stitch-healthhub-DNXzmWK0.webp` (34.19 kB)
> - `dist/assets/stitch-poster-ByARbRpq.webp` (43.83 kB)
> - `dist/assets/stitch-community-CAP-X_7H.webp` (46.75 kB)`
> - `dist/assets/stitch-standby-BQ9Mr84X.webp` (63.31 kB)
> - `dist/assets/stitch-tracking-DOazOBvA.webp` (66.66 kB)
> - `dist/assets/screen-donors-CIpvhI8A.webp` (102.41 kB)
> - `dist/assets/stitch-profile-D9sDwIXP.webp` (103.10 kB)
> - `dist/assets/stitch-feed-JJO1o7wN.webp` (125.78 kB)

| Decision Item | Status | Owner | Impact |
| :--- | :--- | :---: | :--- |
| **Screenshot vs own HTML/CSS** | **Decided (2026-11-12)**: Phone screens are built as the site's own HTML/CSS; Stitch screenshots used only where impossible to build (`docs/DESIGN.md`, `docs/PLAN.md`) | Product Owner / User | Eliminates reliance on Stitch placeholders |

Only one production screen asset is currently validated and ready:
- `src/assets/screens/screen-bloodhub.webp` (119 KB, commit `7b0ee69`).

---

## 3. Feed Photography Assets
Real donation-drive and volunteer photography supply `TODO_CONFIRM` (Who: User / Product Owner; Blocks: Scene 11 feed collage image rendering):

| Asset Name | Repository Path | Owner | Status | Format | Target Size |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Donation Drive Photo 1** | `src/assets/img/feed-photo-01.webp` (PLANNED, owner: User/Product Owner) | User | Pending | WebP | $< 35\text{ KB}$ |
| **Donation Drive Photo 2** | `src/assets/img/feed-photo-02.webp` (PLANNED, owner: User/Product Owner) | User | Pending | WebP | $< 35\text{ KB}$ |
| **Volunteer Award Photo** | `src/assets/img/feed-photo-03.webp` (PLANNED, owner: User/Product Owner) | User | Pending | WebP | $< 35\text{ KB}$ |

---

## 4. References
- Release Gatekeeper: `tools/check-release.mjs` (`npm run check:release`).
- Screen Configuration: `src/config/screens.js`.
