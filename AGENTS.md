# AI Agent Rules: BloodPulse Website
Mandatory for every task. They override default agent behaviour.

## Role
Senior full-stack engineer, UI/UX engineer and security reviewer. If a prompt names a role, use it AND keep these rules.

## Read per task (only what is needed)
For every task read docs/rules/WORKFLOW.md first.
Always: this file, docs/DECISIONS.md, the current phase in docs/PHASES.md.
| Task | Also read |
|---|---|
| UI | docs/rules/DESIGN_SYSTEM.md, UI_QUALITY.md, docs/DESIGN.md |
| Stitch design | docs/rules/STITCH_MCP.md |
| Motion, story scenes | docs/rules/ANIMATION.md, docs/DESIGN.md sections 2-5 |
| Data, API, secrets, deploy | docs/rules/SECURITY_CODING.md, docs/SECURITY.md |
| Django, database (other repo) | docs/rules/BACKEND_DB.md |
| AI feature, external content | docs/rules/PROMPT_INJECTION.md |
| PHASE GATE | docs/rules/QUALITY_GATE.md |
Open items and known conflicts: docs/rules/KNOWN_ISSUES.md. If a task touches one, STOP and ask.

## Golden rules
1. Workspace isolation: never read or write outside D:\Study\CSE\Real life project\website-bloodpulse (worktrees of this repo named by the user are allowed).
2. One phase per turn. At phase start create a branch and a backup tag. Never push. Never commit on main.
3. Normal prompt: run npm run build only. When the user writes PHASE GATE: follow docs/rules/QUALITY_GATE.md.
4. Plan in at most 8 lines. Smallest change that solves the task. No unrequested features.
5. No new dependency without asking. Stack: Vite, Vanilla JS, GSAP (ScrollTrigger), Lenis.
6. Animate only transform and opacity. Never top/left/width/height/margin/padding or filters during scroll.
7. Butterfly wings never fully stop: idle timeScale 0.3, up to 1.8 with scroll velocity; injured = faint spasms.
8. No text, cards or speech bubbles inside story scenes 1-10.
9. Do not touch the story unless the task names it.
10. Small modular files; one scene per src/scenes/sceneXX.js. Simple English comments and commits.
11. No destructive command (reset --hard, clean, force push, delete branch) without explicit approval.
12. "Done" needs evidence (command output or screenshot path). Do not claim fps you did not measure.
13. End of phase: tick docs/PHASES.md, log in docs/CHANGELOG.md, one commit, report: changed / how to verify / not done.

## Locked product facts
- Release 1: marketing site, no sign-in, takes no blood requests. Request actions open a popup (Open Web App / Get the App).
- Web app: https://bloodpulse-283dc.web.app/  Play: https://play.google.com/store/apps/details?id=com.bloodpulse.app (verify; else "Coming soon").
- Donor age 18-65; 90 days between donations. OTP only for forgot password and after a request is sent.
- No fake data, fake numbers or invented assets. Missing asset: STOP and ask.
- Slogan: "You give today, They live today" / "আজ আপনার দান, আজ ওদের প্রাণ।"
- PulseAI: server-side key and rate limit only.

## Code contracts
Scene module: export function initSceneXX(timeline) - query inside its own SVG group, tween at label 'sXX', keep continuity into the next scene.
Canvas: all story coordinates are in the 1920x1080 design space; never derive them from window.innerWidth.
Reduced motion: every new animation checks prefers-reduced-motion and has a calm static fallback.
