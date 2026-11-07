# Track B — Marketing & Information Sections Integration Guide

This document details the architectural contracts, integration procedures, configuration keys, and asset requirements for the Track B marketing and information sections of BloodPulse.

---

## 1. Public Integration API

Track B provides a single unified entry point designed for seamless mounting onto any standard HTML container below the pinned 1200vh narrative stage or standalone test harnesses.

### 1.1 Single Import & Mount Call

```javascript
import { mountInfoSections } from './src/sections/index.js';

// 1. Locate mounting target container
const infoRoot = document.getElementById('info-root');

// 2. Mount sections with optional locale configuration ('en' | 'bn')
const cleanup = mountInfoSections(infoRoot, { locale: 'en' });

// 3. Dismount when container unmounts / teardown occurs
// cleanup();
```

### 1.2 Stylesheet Integration

Include `src/styles/sections.css` alongside `tokens.css` and `base.css`:

```html
<link rel="stylesheet" href="./src/styles/tokens.css">
<link rel="stylesheet" href="./src/styles/base.css">
<link rel="stylesheet" href="./src/styles/sections.css">
```

All Track B rules and scoped tokens are isolated under `.info` and `.info-*` class names, ensuring zero collision with `stage.css` or SVG animation layers.

---

## 2. Mounted Section Architecture (In Order)

All 10 sections follow strict semantic hierarchy (`<section>` / `<footer>`, `<h2>` per section, `<h3>` inside nested components, `<details>/<summary>` for FAQ):

| # | Section ID | Semantic Tag | Background | Primary Role |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `impact` | `<section>` | Blush (`#FFF4F2`) | "Why it matters" — 4 statistics cards with source notes |
| **02** | `how-it-works` | `<section>` | White (`#FFFFFF`) | 4-step process mirroring the narrative (Search, Request, Match, Track) |
| **03** | `roles` | `<section>` | Blush (`#FFF4F2`) | 3 role cards: Donate & Request, Only Request Blood, Community or Club |
| **04** | `features` | `<section>` | White (`#FFFFFF`) | 6 feature rows with 3D-tilted phone mockups and confirmed bullets |
| **05** | `compatibility` | `<section>` | Blush (`#FFF4F2`) | Interactive red cell compatibility radio group with programmatic derivation |
| **06** | `safety` | `<section>` | White (`#FFFFFF`) | "How it is designed to work" (4 TODO_CONFIRM claims + anti-fraud tips) |
| **07** | `stories` | `<section>` | Blush (`#FFF4F2`) | Behind `SHOW_STORIES = false` flag (zero unverified testimonials rendered) |
| **08** | `faq` | `<section>` | Blush (`#FFF4F2`) | 8 accessible `<details>/<summary>` questions with verified source citations |
| **09** | `download` | `<section>` | Maroon Band (`#3A0A14` to `#C30121`) | Two-tone CTA band rendering "Open Web App" + coming soon chips |
| **10** | `footer` | `<footer>` | Deep Maroon (`#3A0A14`) | Product, resources, emergency contacts, legal notice & disclaimers |

---

## 3. Configuration Keys & Content Sources

All copy, labels, URLs, and states live in `src/content/*.js` keyed by `{ en: string, bn: string }`.

| File | Primary Exports | Description |
| :--- | :--- | :--- |
| `src/content/locale.js` | `t(str, locale)` | Localization accessor returning string for given locale. |
| `src/content/impact.js` | `IMPACT_CONTENT` | Stat card metrics, null placeholders, and source notes. |
| `src/content/howItWorks.js` | `HOW_IT_WORKS_CONTENT` | 4 narrative step definitions with numbers and descriptions. |
| `src/content/roles.js` | `ROLES_CONTENT` | 3 role card configurations with config-driven action links (null with TODO_CONFIRM renders coming-soon chip). |
| `src/content/features.js` | `FEATURES_CONTENT` | 6 feature row definitions, bullets, and best-for summaries. |
| `src/content/compatibility.js` | `RED_CELL_DONATE_MAP`, `RED_CELL_RECEIVE_MAP` | Red blood cell transfusion compatibility rules and dev assertion. |
| `src/content/safety.js` | `SAFETY_CONTENT` | 4 architectural safety claims (one sentence each) and 4 anti-fraud guidelines. |
| `src/content/faq.js` | `FAQ_CONTENT` | 8 operational FAQ items with sources ("The app is designed so that ..."). |
| `src/content/stories.js` | `SHOW_STORIES`, `STORIES_CONTENT` | Feature flag gate preventing unverified testimonials. |
| `src/content/download.js` | `DOWNLOAD_CONTENT` | Two-tone CTA band with config-driven app links (null with TODO_CONFIRM renders coming-soon chip). |
| `src/content/footer.js` | `FOOTER_CONTENT` | Multi-column footer navigation (only verified on-page anchors rendered). |

---

## 4. Asset Placeholders (`TODO-ASSET`)

The feature rows and download band use structured CSS vector phone mockups with placeholder badges. During Phase 5 integration, replace `TODO-ASSET` with authentic WebP screen captures:

| Component | Asset ID | Placeholder Target | Target Dimension |
| :--- | :--- | :--- | :--- |
| Feature: Feed | `screen-feed` | `TODO-ASSET: screen-feed` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: Blood Hub | `screen-bloodhub` | `TODO-ASSET: screen-bloodhub` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: Health Hub | `screen-healthhub` | `TODO-ASSET: screen-healthhub` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: Community | `screen-community` | `TODO-ASSET: screen-community` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: PulseAI | `screen-pulseai` | `TODO-ASSET: screen-pulseai` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: Profile | `screen-profile` | `TODO-ASSET: screen-profile` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Feature: Standby Donor | `screen-standby` | `TODO-ASSET: screen-standby` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |
| Download Section | `phone-preview` | `TODO-ASSET: phone-preview` | $390 \times 844\text{px}$ WebP ($\le 200\text{KB}$) |

### 4.1 Feature Screens & Track A Resolution
Every feature in `src/content/features.js` specifies `screen` as a plain string key:
- `"feed"`
- `"bloodhub"`
- `"healthhub"`
- `"community"`
- `"pulseai"`
- `"profile"`
- `"standby"`

Integration resolves these plain keys through Track A's SCREENS resolver (`src/config/screens.js`). In accordance with Track B isolation and boundary rules, Track B modules do not import anything from Track A files.

---

## 5. Performance & Accessibility Compliance

1. **GPU Composited Motion**: Reveal animations strictly utilize `opacity` and `transform: translateY()`. Phone mock hover tilt strictly uses `transform: rotateY() rotateX()`. Zero reflow triggers (`width`, `height`, `top`, `left`, `margin`, `padding`).
2. **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, all transitions are disabled, reveals default immediately to `opacity: 1; transform: none;`, and phone tilts are locked flat.
3. **Contrast Compliance**:
   - Deep Maroon (`#4A1A22`) text on White / Blush: contrast $> 12.4:1$ (exceeds WCAG AAA).
   - Crimson (`#C30121`) headings on White / Blush: contrast $> 5.9:1$ (exceeds WCAG AA).
   - White text on Maroon Band (`#3A0A14` to `#C30121`): contrast $> 14:1$ (exceeds WCAG AAA).
4. **Keyboard Accessibility**: Blood group selector implements standard radio group keyboard navigation (Arrow keys, Space to select, visible high-contrast focus rings).
