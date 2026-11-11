# External Integration & Asset Pipeline Specification — BloodPulse Website

## 1. Integration Scope & Boundaries
The BloodPulse marketing site is an isolated client-side presentation that integrates with the external ecosystem via **outbound navigation links** and an **ingestion pipeline for Flutter mobile app assets** (`docs/TRD.md#section-1`).

---

## 2. Outbound Destination Routing
Visitors are routed to operational BloodPulse platforms via secured anchor links (`index.html`, `src/scenes/scene01.js`):

| Target Platform | UI Touchpoint | Destination URL / Status | Question & Blocker |
| :--- | :--- | :--- | :--- |
| **BloodPulse Web App** | `.floating-cta` & Scene 01 | `https://app.bloodpulse.org` (UNVERIFIED invented placeholder); `https://bloodpulse-283dc.web.app` (NOT confirmed as live web-app URL — user has not answered) | Live web-app URL confirmation `TODO_CONFIRM` (Who: User / Product Owner; Blocks: Web App CTA navigation) |
| **Google Play Store** | Scene 01 & Footer CTAs | `https://play.google.com/store/apps/details?id=org.bloodpulse` (UNVERIFIED invented placeholder) | Google Play Store ID & URL `TODO_CONFIRM` (Who: User / Product Owner; Blocks: Play Store CTA navigation) |
| **Apple App Store** | Scene 01 & Footer CTAs | `https://apps.apple.com/app/bloodpulse/id000000000` (UNVERIFIED invented placeholder) | Apple App Store ID & URL `TODO_CONFIRM` (Who: User / Product Owner; Blocks: App Store CTA navigation) |
| **Store Release Dates** | Launch Roadmap | Pending official store review | Mobile app store release dates `TODO_CONFIRM` (Who: User / Product Owner; Blocks: store download button activation) |

All outbound hyperlinks strictly enforce `target="_blank"` and `rel="noopener noreferrer"` to protect visitors against reverse tabnabbing attacks (`docs/SECURITY.md#section-3.3`).

---

## 3. Flutter App Asset Ingestion Pipeline
To showcase authentic application interfaces inside the phone chassis:
1. **Asset Optimization**: Raw Flutter screenshots from `src/assets/img/` are processed with `sharp` into WebP format (`quality: 80`, max width `585px`, file size $< 200\text{ KB}`) via `tools/convert-placeholders.mjs` (commit `7b0ee69`).
2. **Resolver Contract (`src/config/screens.js`)**: Resolves authentic assets from `src/assets/screens/` (e.g. `src/assets/screens/screen-bloodhub.webp`), falling back to `src/assets/screens/placeholder/` (e.g. `src/assets/screens/placeholder/stitch-donors.webp`) with debug badges.
3. **Release Enforcement**: `npm run check:release` executes `tools/check-release.mjs`, asserting all 10 screen entries resolve to production assets and blocking builds containing mock data (`Sarah Jenkins`, `Tanvir`, `Rahman Kabir`).

---

## 4. References
- For asset inventory, see [ASSETS.md](file:///docs/ASSETS.md).
- For release governance, see [PLAN.md](file:///docs/PLAN.md).
