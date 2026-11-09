# Multi-Track Project Plan & Governance — BloodPulse Website

## 1. Multi-Track Partitioning & File Ownership
Development is divided across five parallel tracks with strict file ownership to prevent merge conflicts:

| Track | Focus Area | Owned Files & Directories | Dev Port |
| :--- | :--- | :--- | :---: |
| **Track A** | Animation, Stage & Choreography | `src/scenes/scene01.js` through `src/scenes/scene09.js`, `src/engine/`, `src/config/`, `src/assets/svg/` | `5173` |
| **Track B** | Story Completion & Info Sections | `src/scenes/scene10.js` through `src/scenes/scene12.js` (planned TODO_CONFIRM), `src/content/`, `index.html` (info/footer) | `5174` |
| **Track C** | National Map & Vector Assets | `src/assets/svg/bangladesh*.svg`, `src/config/districts*.js`, `docs/TODO-USER-MAP.md` | `5175` |
| **Track D** | Documentation & Developer Ops | `docs/*.md`, `docs/changelog/track-d.md`, `README.md` | `5176` |
| **Track E** | QA, Automated Testing & Security | `tools/`, test scripts, CI verification workflows | `5177` |

---

## 2. Port Allocations & Development Servers
Each track operates on a distinct port during local testing to avoid socket collisions (`package.json`):
- `5173`: Track A (`npm run dev`)
- `5174`: Track B (`npx vite --port 5174` TODO_CONFIRM)
- `5175`: Track C (`npx vite --port 5175` TODO_CONFIRM)
- `5176`: Track D (`npx vite --port 5176` TODO_CONFIRM)
- `5177`: Track E (`npx vite --port 5177` TODO_CONFIRM)

---

## 3. Merge Order & Dependency Chain
To maintain stability, branch integration into `main` must follow this sequence:
```
[Track A: Core Stage & Scenes 1-9] (Foundation)
             │
             ▼
[Track C: Real Map Geometry] (Plugs into Scene 07)
             │
             ▼
[Track B: Scenes 10-12 & Info Sections] (Story & Content Complete)
             │
             ▼
[Track D: Documentation Suite] (Full System Truth)
             │
             ▼
[Track E: QA Harness & Security Audit] (Release Certification)
```

---

## 4. Governance Rules & Quality Gates
1. **One Commit per Work Package (WP)**: Every task/WP must culminate in an isolated, descriptive commit (AGENTS.md rule 11).
2. **Build Gate**: `npm run build` must complete with exit code 0 and zero warnings/errors (`package.json`).
3. **Release Gatekeeper**: `npm run check:release` must verify all 10 screen assets and assert zero mock data leaks (`tools/check-release.mjs`, commit `7b0ee69`).
4. **No Remote Push**: All track branches remain local until confirmed by user (AGENTS.md rule 11).
5. **No File Overlap**: No track modifies files outside its declared ownership matrix.

---

## 5. References
- For sequential roadmap, see [PHASES.md](file:///docs/PHASES.md).
- For technical contracts, see [TRD.md](file:///docs/TRD.md).
