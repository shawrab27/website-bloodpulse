# BloodPulse Website: Phases (single source of "what next")

## 0. When the user says "Continue"
1. Read AGENTS.md, this file, docs/DECISIONS.md, and only the rule files the task needs.
2. Run `git status`, `git log --oneline -5`, `git branch`. If they disagree with this file, STOP and report.
3. Take the first task not marked `[x]`. Do one phase at a time.
4. State: role, goal, plan (max 8 lines).
5. Loop: execute -> check -> fix -> re-check (max 3 tries per problem, then stop).
6. Report: changed files, evidence (command output, screenshot paths), yes/no table, not tested, next task.
7. Update the status here.

Status: `[ ]` to do, `[~]` in progress or waiting for user, `[x]` user approved. Only the user's approval gives `[x]`.

## Always STOP and ask before
Commit, merge, push, deploy, installing anything, deleting, changing a locked rule, touching story code when the task does not name it, or when a design frame, asset or decision is missing. Never guess.

## Global rules: docs/rules/WORKFLOW.md (every task)
Backend work lives in the app repo: docs/BACKEND_TASKS.md. B1 (urgent security) comes first.

## Phase 0: Foundation  [x]
- [x] Add to AGENTS.md: "For every task read docs/rules/WORKFLOW.md first"
- [x] Correct DATABASE.md, API.md, SECURITY.md, ARCHITECTURE.md to match docs/DATA_AND_API.md
- [x] Fix stale docs: Georgia -> Anek Latin / Anek Bangla; old phase numbers in CHANGELOG; DEPLOYMENT vs DECISIONS
- [x] Add docs/SETUP.md, FEATURES.md (per-feature flow), INTEGRATIONS.md, DEBUGGING.md from real repo facts only
- [x] Skills into .agents/skills: frontend-design, web-design-guidelines, emilkowalski. Show source and content, then ask
- [x] Check docs/design-ref/ (view, phone, dark theme, bangla): list missing or inconsistent frames; do not re-export

## Phase 1: Common layout  [x] approved
- [x] Home slogan in two lines: "You give today," / "They live today", clearly visible gradient (match approved frame)
- [x] TopBar matches the master frame "topvar refferance" (list differences in px first)
- [x] Collect the user's other layout problems
- [x] Check widths 1920, 1366, 1280, 1024, 768, 390, 360; light/dark; EN/BN; text 90/130%

## Phase 2: Home + butterfly  [ ]
- [ ] Read-only plan first: shared TopBar/Footer on index.html without breaking the scroll story; wait for approval
- [ ] Move story to src/features/story (no visual change), then add as one Home section
- [ ] Story changes: butterfly heads the way it moves; remove red circles; more engaging text; background matches site; better map
- [ ] Clickable story features: 5-6 s preview, then log-in prompt linking to the web app
- [ ] Phone layout of the butterfly; scenes 10-12; real screenshots (ask if missing)

## Phase 3: Give, Thalassemia, Dengue, Health  [~]
- [~] Give (`give.html`)
- [~] Thalassemia (`thalassemia.html`)
- [~] Dengue (`dengue.html`)
- [~] Health (`health.html`)
## Phase 4: Near You, District map, Hospital  [~]
- [~] Near You (`near-you.html`)
- [~] District map (`district-map.html`)
- [~] Hospital (`hospital.html`)
## Phase 5: Poster, Family shield, PulseAI  [~]
- [~] Poster (`poster.html`)
- [~] Family shield (`family-shield.html`)
- [~] PulseAI (`pulseai.html`)
## Phase 6: Play, 404 game, Stories, Safety, Privacy, Terms  [~]
- [~] Play (`play.html`)
- [~] 404 game (`404.html`)
- [~] Stories (`stories.html`)
- [~] Safety (`safety.html`)
- [ ] Privacy (`privacy.html`)
- [ ] Terms (`terms.html`)
For phases 3-6, per page: match design frame -> build with shared components -> all states (loading, empty, error, offline) -> gate.

## Animation (after each page's static design is approved)  [ ]
Follow docs/ANIMATIONS.md, one animation at a time.

## Release check  [ ]
docs/rules/QUALITY_GATE.md, `npm run check:release`, secret scan, all links, rollback ready.

## Where direction may change (keep in one place, never hard-code)
| Topic | Keep change local to |
|---|---|
| App and store links | src/config/links.js |
| Text, EN/BN | src/shared/i18n.js |
| Colors, sizes | src/styles/tokens.css |
| Medical values (age 18-65, 90 days) | one config file; doctor review before launch |
| Hosting (free tier or VPS) | deploy/ and docs/DEPLOYMENT.md |
| PulseAI server | one adapter module; no key in client |
| Release 2 (login, stories, pledge) | new feature folders; do not build early |
| Story redesign | src/features/story only |

## Code standards
- One job per file; aim under 200 lines. Reuse shared components; no copied markup.
- Clear names, no dead code, no debug logs in production.
- No raw colors or hard-coded text. Config over constants in code.
- Handle missing elements and failed requests; one broken section must not blank the page.
- Animate transform/opacity only; clean up listeners, timers and ScrollTriggers.
- No new dependency without approval. `npm run build` with 0 errors before reporting.
