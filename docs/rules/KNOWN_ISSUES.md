# Open items and conflicts (found 2026-12-23 from docs and source; verify before acting)
| # | Issue | Needed |
|---|---|---|
| 1 | Floating button in index.html points to #webapp; no handler found in src | Fixed in Phase 1: pointed to https://bloodpulse-283dc.web.app/ |
| 2 | src/main.js always starts the QA harness and debug HUD | Fixed in Phase 1: gated behind import.meta.env.DEV |
| 3 | docs/SECURITY.md CSP allows only self fonts and scripts | Self-host fonts; do not loosen CSP |
| 4 | Same CSP file sets geolocation=() but Near You may need location | Decide before Phase 4 |
| 5 | DESIGN.md shows story captions; AGENTS.md says no text in story scenes | User decides; change nothing meanwhile |
| 6 | Heading font: Georgia (DESIGN.md) vs Anek Latin (later idea) | Decided: Anek Latin for headings, Anek Bangla for Bangla (self-hosted woff2) |
| 7 | DESIGN.md dark palette is TBD | Decided: approved dark palette in src/styles/tokens.css and docs/DECISIONS.md |
| 8 | DESIGN.md has soft bokeh in the story stage | Allowed only there; banned elsewhere |
| 9 | innerHTML in config/screens.js and engine/wings.js | Keep static text only; never user data |
| 10 | DESIGN.md storyboard says 1200vh; tokens.css says 500vh | Do not change without asking |
