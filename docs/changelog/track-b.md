# Track B Changelog — Marketing & Information Sections

All notable changes and deliverables implemented within the Track B worktree (`branch: track-b-info-sections`).

---

## [Unreleased] - 2026-11-06

### Added
- **Content Single Source of Truth (`src/content/`)**:
  - `locale.js`: Localization accessor with fallback support.
  - `wording.js`: Editorial validation rules ("Donations completed", "Requests supported", no single university mentions).
  - `impact.js`: 4 stat cards with source notes, null values defaulting to em dashes (`—`), and `TODO_SOURCE` status flags.
  - `howItWorks.js`: 4-step process mirroring narrative progression (Search, Request, Match, Track).
  - `roles.js`: Exactly 3 user roles (Donate & Request, Only Request Blood, Community or Club).
  - `features.js`: 6 core feature rows with confirmed bullets, `bestFor` targets, and `TODO-ASSET` screen identifiers; unconfirmed PulseAI voice/fare bullets flagged `TODO_CONFIRM` and unrendered.
  - `compatibility.js`: Red blood cell compatibility matrix with `deriveCanReceiveFrom()` programmatic derivation and self-executing dev-time unit assertions.
  - `safety.js`: "How it is designed to work" framework with 4 `TODO_CONFIRM` claims and 4 anti-fraud guidelines.
  - `faq.js`: 8 clinical and operational questions with verified source notes; clinical donation interval guidance without days.
  - `stories.js`: Strict `SHOW_STORIES = false` feature flag preventing unverified testimonials.
  - `download.js`: Two-tone CTA configuration rendering only "Open Web App" and disabled "Coming soon" store chips.
  - `footer.js`: Multi-column site navigation, emergency hotlines (16263, 999), and non-profit disclaimer.
  - `index.js`: Clean single-entry re-export of all content modules.

- **Sections Styling & Harness**:
  - `src/styles/sections.css`: Scoped `.info` CSS tokens, alternating section backgrounds (blush, white, deep maroon band), 3D phone tilt with hover flattening, GPU-composited scroll reveal, responsive layouts for 1024px and 640px tiers, and full `prefers-reduced-motion` overrides.
  - `info.html`: Standalone dev harness verifying all 10 sections on isolated port 5174.

- **Modular Section Components (`src/sections/`)**:
  - `impact.js`: `createImpactSection()`
  - `howItWorks.js`: `createHowItWorksSection()`
  - `roles.js`: `createRolesSection()`
  - `features.js`: `createFeaturesSection()`
  - `compatibility.js`: `createCompatibilitySection()`
  - `safety.js`: `createSafetySection()`
  - `stories.js`: `createStoriesSection()` (clean null-return under flag)
  - `faq.js`: `createFaqSection()`
  - `download.js`: `createDownloadSection()`
  - `footer.js`: `createFooterSection()`
  - `index.js`: `mountInfoSections(root, options)` public API with automatic IntersectionObserver scroll reveal and cleanup return.

- **Documentation & QA**:
  - `docs/info-sections.md`: Comprehensive integration guide, single mount API spec, configuration tables, and placeholder asset map.
  - `docs/qa/track-b/desktop-1440.webp`: Visual verification screenshot captured at 1440px desktop width (<600 KB).
  - `docs/qa/track-b/mobile-390.webp`: Visual verification screenshot captured at 390px mobile width (<350 KB).

---

## [B.1 Fixes] - 2026-11-07

### Changed & Fixed
- **Footer**:
  - Emergency hotline numbers (16263, 999) marked `TODO_CONFIRM` (`rendered: false`) and excluded from DOM.
  - Non-profit and medical disclaimer marked `TODO_CONFIRM` (`rendered: false`) and excluded from DOM.
  - Retained confirmed brand and placeholder navigation links.
- **FAQ & Safety**:
  - Clinical interval question marked `TODO_SOURCE` (`rendered: false`) and excluded from rendering in `faq.js`.
  - Exactly 7 confirmed app-behavior FAQ questions rendered via `<details>/<summary>`.
  - 4 architectural safety claims retained and flagged with visible `TODO_CONFIRM` badges.
- **Dead Code Cleanup**:
  - Removed unused files `src/content/safetyFaq.js` and `src/content/wording.js`.
  - Cleaned up exports in `src/content/index.js`.
- **Feature Screen Keys**:
  - Standardized every `features[].screen` as a plain string key (`feed`, `bloodhub`, `healthhub`, `community`, `pulseai`, `profile`).
  - Documented Track A resolver integration contract in `docs/info-sections.md`.
- **QA Assets**:
  - Converted QA screenshots to optimized WebP format (`desktop-1440.webp` @ 586 KB, `mobile-390.webp` @ 328 KB, both well under 800 KB).
  - Removed bloated PNG originals.

---

## [B.2 Fixes] - 2026-11-07

### Changed & Fixed
- **URLs & Domains**:
  - Removed all invented domains and protocol URLs (`https://bloodpulse.org/...`, `tel:...`).
  - Configured app and download links as `null` with `status: 'TODO_CONFIRM'` and `rendered: false`.
  - Rendered disabled "Coming soon" chips for unconfirmed actions in Download and Roles sections.
- **Dead Anchors in Footer**:
  - Set dead anchors (`#privacy`, `#terms`, `#contact`) to `rendered: false` with `status: 'TODO_CONTENT'`.
  - Retained only verified on-page anchors (`#how-it-works`, `#roles`, `#safety`, `#faq`, `#compatibility`).
  - Updated footer column renderer to omit empty columns.
- **Safety Cards**:
  - Reduced claims to exactly one sentence each:
    1. "Donor cards show limited info before accept."
    2. "Contact details stay hidden until a donor accepts."
    3. "A one-time email code confirms emergency requests."
    4. "Fake-account detection exists."
  - Stripped all unconfirmed speculative details.
- **FAQ Framing**:
  - Standardized the 3 answers restating safety claims to use: "The app is designed so that ...".
- **Footer Tagline**:
  - Updated to strictly: "Bangladesh's national blood network."
- **UTF-8 Proof**:
  - Verified `src/content/footer.js` byte-level UTF-8 encoding (`0xC2 0xA9` for `©`).

---

## [B.4 Features] - 2026-11-07

### Added & Updated
- **Standby Donor Feature**:
  - Added "Standby Donor" as a confirmed platform feature module in `src/content/features.js` with `screen: 'standby'`.
  - Neutral wording, zero numbers, zero time claims: "When an accepted donor cannot complete the donation, the platform can alert a standby donor."
- **PulseAI Feature Wording**:
  - Updated headline and bullets to explicitly highlight "guided help".
  - Marked roadmap capabilities (voice input and travel-fare estimates) as `TODO_CONFIRM` (`rendered: false`) pending Tech Lead confirmation.
- **Donor Search Guardrails**:
  - Preserved strict boundary against mentioning unconfirmed or unimplemented donor search steps.

---

## [B.5 Fixes] - 2026-11-09

### Removed Non-Owned Files
- Removed files outside Track B ownership (`src/assets/geo/bangladesh.svg`, `src/config/districts.js`, `src/assets/img/screen-donors.png`, `src/assets/img/screen-donors.webp`).

### Public Copy Cleanup
- **Debug Flag Isolation**:
  - Gated `TODO_CONFIRM`, `TODO_SOURCE`, and the "Architecture Stage Verification Pending" badge to render only when `?debug=1`.
- **Public Safety Subtitle**:
  - Replaced with neutral sentence making no claim: "Platform design principles and volunteer guidelines."
- **Anti-Fraud Guidelines**:
  - Removed unsourced "strictly unpaid" tip (marked `status: 'TODO_SOURCE'`, `rendered: false`).
- **FAQ Approved Wording**:
  - Standardized the 3 safety-related answers to approved copy:
    - "BloodPulse is designed so that contact details stay hidden until a donor accepts."
    - "BloodPulse is designed to confirm emergency requests with a one-time email code."
    - "BloodPulse includes fake-account detection."
- **Action Buttons & Chips**:
  - Converted all "Coming soon" chips and action buttons to plain text without emojis.
- **Standby Donor Feature**:
  - Kept exactly one confirmed bullet: "When an accepted donor cannot complete the donation, the platform can alert a standby donor."
- **PulseAI Feature**:
  - Updated headline to: "Q&A and guided help for blood and platform questions".

---

## [B.5d Mechanical Audit & Count Reconciliation] - 2026-11-10

### Reconciled & Audited
- **Debug Marker Count (16 vs 15)**:
  - Corrected reconciliation: Exactly 16 debug elements render on `info.html?debug=1`:
    - 8 `[TODO-ASSET]` placeholder badges (7 in `src/sections/features.js:140`, 1 in `src/sections/download.js:109`).
    - 4 `[TODO_CONFIRM]` badges (`src/sections/safety.js:88`).
    - 3 `[TODO_SOURCE: ...]` source notes (`src/sections/impact.js:63`).
    - 1 `[Architecture Stage · Verification Pending]` badge (`src/sections/safety.js:46`).
    - Total: $8 + 4 + 3 + 1 = 16$ debug elements.
    - Earlier report noted 15 based strictly on literal regex match for substring `"TODO"` (omitting the "Verification Pending" badge). The true DOM debug count is 16.
- **Platform Features Count (7 vs 6)**:
  - Total feature rows is confirmed at 7 (`feed`, `bloodhub`, `healthhub`, `community`, `pulseai`, `profile`, and `standby` added in Task B.4). Historical 6-count reflected initial state prior to Standby Donor addition.
- **Unrendered Feature Copy Strings (16 vs 15 vs 14)**:
  - Confirmed exactly 16 strings flagged `rendered: false` in `src/content/features.js`:
    - 1 in Group A (A1: feed `bestFor`).
    - 13 in Group B (B1-B7 headlines & bestFor, B8-B9 PulseAI roadmap bullets, B10-B13 headlines & bestFor).
    - 2 in Group C (C1-C2: Health Hub headline & bestFor).
    - Total in `features.js`: $1 + 13 + 2 = 16$.
    - Reconciles earlier table of 14 (which excluded B8 & B9 from B.5b audit) and 15 (which excluded Group A).
- **FAQ Question Count (8 Total vs 7 Rendered)**:
  - Confirmed 8 questions defined in `src/content/faq.js`: exactly 7 rendered via `<details>/<summary>`, and 1 clinical interval question gated (`status: 'TODO_SOURCE'`, `rendered: false`).
- **Roadmap Verification (B8 / B9)**:
  - Confirmed `pulseai-voice` (B8) and `pulseai-travel-fare` (B9) remain `rendered: false` with `status: 'TODO_CONFIRM'`. No implementation source exists; they remain hidden from the DOM.
- **Copy Audit Agreement**:
  - Script-generated audit confirms 40 unapproved authored copy strings (5 Group A, 30 Group B, 5 Group C), all with `rendered: false`.

