# Open Questions & Confirmations Needed — BloodPulse Website

## 1. Product & Content Decisions (`TODO_CONFIRM`)

| ID | Topic | Open Question | Who | Source / What it Blocks |
| :---: | :--- | :--- | :---: | :--- |
| **Q01** | PulseAI & Search Steps | Does the app itself get the PulseAI roadmap and the new search step order, or are the website screens labelled illustrative? `TODO_CONFIRM` | User / Product Owner | `docs/PRD.md#L155`, Scene 11 & Feature Tour (`src/content/features.js` PLANNED, owner: Track B) |
| **Q02** | Live Web-App URL | Is `https://bloodpulse-283dc.web.app` confirmed as the live web-app URL (user has not answered; `app.bloodpulse.org` is UNVERIFIED)? `TODO_CONFIRM` | User / Product Owner | `docs/INTEGRATION.md#L13`, CTA routing |
| **Q03** | Google Play Store URL | Confirm Google Play Store package ID & URL (`org.bloodpulse` is UNVERIFIED placeholder) and store release date. `TODO_CONFIRM` | User / Product Owner | `docs/INTEGRATION.md#L14`, Store download CTA |
| **Q04** | Apple App Store URL | Confirm Apple App Store ID & URL (`id000000000` is UNVERIFIED placeholder) and store release date. `TODO_CONFIRM` | User / Product Owner | `docs/INTEGRATION.md#L15`, Store download CTA |
| **Q05** | Product Claims Verification | Verify platform claims/statistics and design-intent safety claims (`rendered` framed as "How it is designed to work"). `TODO_CONFIRM` | Product Owner / Backend Team | `docs/SECURITY.md#L61`, Public marketing metrics |

## 2. Asset & Map Questions (`TODO_CONFIRM`)

| ID | Topic | Open Question | Who | Source / What it Blocks |
| :---: | :--- | :--- | :---: | :--- |
| **Q06** | Map Distance Point Method | Map distance is shown between requester and donor inside one district; what exact point method should be used? `TODO_CONFIRM` | User / Product Owner | `docs/DESIGN.md`, `docs/PLAN.md`, Scene 07–09 map trajectory |
| **Q07** | Official Logo Vector | Provide final BloodPulse vector logo SVG (`src/assets/svg/logo-bloodpulse.svg` PLANNED, owner: User/Product Owner). `TODO_CONFIRM` | User / Product Owner | `docs/ASSETS.md#L11`, Scene 1 & 12 branding |
| **Q08** | Poster Template SVG | Provide final emergency poster mockup SVG (`src/assets/svg/poster-template.svg` PLANNED, owner: Track A). `TODO_CONFIRM` | User / Product Owner | `docs/ASSETS.md#L15`, Scene 11 poster interlude |
| **Q09** | Donation-Drive Photos | Provide real donation-drive & volunteer photos (`src/assets/img/feed-photo-*.webp` PLANNED, owner: User/Product Owner). `TODO_CONFIRM` | User / Product Owner | `docs/ASSETS.md#L44`, Scene 11 feed collage |

## 3. Infrastructure & Deployment Questions (`TODO_CONFIRM`)

| ID | Topic | Open Question | Who | Source / What it Blocks |
| :---: | :--- | :--- | :---: | :--- |
| **Q10** | Production Domain | Confirm exact root domain (`bloodpulse.org` and `bloodpulse.com.bd` are UNVERIFIED). `TODO_CONFIRM` | User / Product Owner | `docs/DEPLOYMENT.md#L253`, DNS & SSL setup |
| **Q11** | VPS Operating System | Confirm target Linux distribution version on VPS (Ubuntu 22.04 LTS vs 24.04 LTS). `TODO_CONFIRM` | User / DevOps | `docs/DEPLOYMENT.md#L254`, Server hardening |
| **Q12** | Porjotok+ Co-Hosting | How is Porjotok+ served on the same VPS (ports, Nginx reverse proxy routing)? `TODO_CONFIRM` | User / DevOps | `docs/DEPLOYMENT.md#L255`, Nginx vhost setup |
| **Q13** | Certbot TLS Status | Confirm automated Certbot TLS certificate provisioning status on VPS. `TODO_CONFIRM` | User / DevOps | `docs/DEPLOYMENT.md#L256`, HTTPS listener |
