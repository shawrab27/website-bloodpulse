# Implementation Roadmap & Phase Deliverables — BloodPulse Website

## Overview
Development is partitioned into linear, verifiable phases. Start each phase on a new branch with a backup tag. Never push.

## Phase 0: Docs
- **Status**: [x] In Progress (`docs-r1`)
- **Deliverables**: Consolidated single-source documentation in `AGENTS.md`, `README.md`, and `docs/`.
- **Acceptance Criteria**: One source per topic, all moved-file references fixed, locked facts applied, `npm run build` passes.

## Phase 1: Common Layout
- **Status**: [x] Completed (`phase-1-common-layout`)
- **Deliverables**: Shared header/footer, theme toggle (Light/Dark), language toggle (EN/BN), responsive shell (`360–1920`), text size (`90–130%`).
- **Acceptance Criteria**: Build passes, zero console errors, all links valid, works at `360–1920`px, both themes/languages, keyboard navigable, `prefers-reduced-motion` respected, secret scan clean.

## Phase 2: Home + Butterfly
- **Deliverables**: Home page narrative and interactive red butterfly engine.
- **Acceptance Criteria**: Build passes, zero console errors, butterfly wings never freeze, only `transform`/`opacity` animated, works at `360–1920`px, both themes/languages, keyboard & reduced motion verified.

## Phase 3: Give, Thalassemia, Dengue, Health
- **Deliverables**: Give, Thalassemia, Dengue, and Health pages/sections.
- **Acceptance Criteria**: Build passes, zero console errors, donor age `18–65` and `90 days` interval reflected, no fake data, works at `360–1920`px, both themes/languages, keyboard & reduced motion verified.

## Phase 4: Near You, District Map, Hospital
- **Deliverables**: Near You, District map, and Hospital directory views.
- **Acceptance Criteria**: Build passes, zero console errors, no fake data, works at `360–1920`px, both themes/languages, keyboard & reduced motion verified.

## Phase 5: Poster, Family Shield, PulseAI
- **Deliverables**: Poster, Family shield, and PulseAI integration/UI.
- **Acceptance Criteria**: Build passes, zero console errors, PulseAI uses server-side key + rate limit (no key in website), works at `360–1920`px, both themes/languages, keyboard & reduced motion verified.

## Phase 6: Play, 404 Game, Stories, Safety, Privacy, Terms
- **Deliverables**: Play, 404 game, Stories, Safety, Privacy, and Terms pages.
- **Acceptance Criteria**: Build passes, zero console errors, all links valid, no fake data, works at `360–1920`px, both themes/languages, keyboard & reduced motion verified.

## Release Check
- **Deliverables**: Final `npm run check:release` and full `PHASE GATE` verification.
- **Acceptance Criteria**: `npm run build` and `npm run check:release` pass, zero console errors, all links valid, `360–1920`px, Light/Dark, EN/BN, `90–130%` text size, keyboard, reduced motion, and secret scan clean.
