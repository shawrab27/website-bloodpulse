# Multi-Track Project Plan & Governance — BloodPulse Website

## 1. Multi-Track Partitioning & File Ownership
Development is divided across five parallel tracks with strict file ownership to prevent merge conflicts:

| Track | Focus Area | Owned Files & Directories | Dev Port |
| :--- | :--- | :--- | :---: |
| **Track A** | Animation, Stage & Choreography | `src/scenes/scene01.js` through `src/scenes/scene12.js` (scenes 10–12 PLANNED, owner: Track A), `src/engine/`, `src/config/`, `src/assets/svg/` | `5173` |
| **Track B** | Info Sections (Dev-Only) | `info.html` (dev-only, not in Vite build; PLANNED, owner: Track B), `src/content/` | `5174` |
| **Track C** | National Map & Vector Assets | `src/assets/geo/districts.svg`, `src/assets/geo/bangladesh.svg`, `src/config/districts.js` (PLANNED, owner: Track C, commit `eae7a32` on branch `phase-4-scenes-6-9`, delivered on `track-c-map-assets` `e9b36e8..f4bbdc3`, not merged into `track-d-docs`) | `5175` |
| **Track D** | Documentation & Developer Ops | `docs/*.md`, `docs/changelog/track-d.md`, `README.md`, `AGENTS.md` | Docs only |
| **Track E** | QA, Automated Testing & Security | `tools/`, test scripts, CI verification workflows (`npm run test:security`, `npm run qa:report`, `npm run qa:frames` PLANNED, owner: Track E, commits `0f45a2a`, `c865bd8`, `c2268be`, `324392c` on branch `track-e-qa-security`) | `5175`/`5180` |

---

## 2. Port Allocations & Development Servers
Each track operates on specific ports to avoid collisions:
- `5173`: Track A (`npm run dev`)
- `5174`: Track B (`info.html` dev server)
- `5175`: Track C (`npx vite --port 5175`)
- Track E operates on ports `5175`/`5180` and Chrome CDP `9222`/`9333`; `npm run qa:frames` (PLANNED, owner: Track E, commits `c2268be` and `324392c` on branch `track-e-qa-security`, not merged) uses an embedded server on `5180` and Chrome CDP `9333` (E.4b output). Note that `5175` is shared by C and E, so they must not run concurrently. Invented ports `5176` and `5177` are removed.

---

## 3. Merge Order & Dependency Chain
To maintain stability, branch integration into `main` must follow this sequence:
```
[Track A: Core Stage & Scenes 1-12] (All story scenes belong to Track A)
             │
             ▼
[Track C: Real Map Geometry] (Delivered on track-c-map-assets, merged as eae7a32)
             │
             ▼
[Track B: Info Sections & Content] (info.html dev-only)
             │
             ▼
[Track D: Documentation Suite] (Full System Truth)
             │
             ▼
[Track E: QA Harness & Security Audit] (Release Certification via 5175/5180)
```

---

## 4. Governance Rules & Quality Gates
1. **One Commit per Work Package (WP)**: Every task/WP must culminate in an isolated, descriptive commit (AGENTS.md rule 11).
2. **Build Gate**: `npm run build` must complete with exit code 0 and zero warnings/errors (`package.json`).
3. **Release Gatekeeper**: `npm run check:release` must verify all 10 screen assets and assert zero mock data leaks (`tools/check-release.mjs`, commit `7b0ee69`).
4. **No Remote Push**: All track branches remain local until confirmed by user (AGENTS.md rule 11).
5. **No File Overlap**: No track modifies files outside its declared ownership matrix.

---

## 5. User Decisions (2026-11-12 — Decided)
1. **No Rings, Circles, or Glows (`decided`)**: Zero decorative rings, circles, bokeh, halos, or glows anywhere.
2. **All-Light Backgrounds (`decided`)**: Story scenes use light backgrounds only; no dark maroon scenes.
3. **HTML/CSS Phone Screens (`decided`)**: Phone screens are the site's own HTML/CSS; Stitch screenshots only where impossible to build.
4. **Intra-District Map Distance (`decided`)**: Map distance is shown between requester and donor inside one district (exact point method `TODO_CONFIRM`).

---

## 6. References
- For sequential roadmap, see [PHASES.md](file:///docs/PHASES.md).
- For technical contracts, see [TRD.md](file:///docs/TRD.md).
