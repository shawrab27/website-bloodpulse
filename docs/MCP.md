# Model Context Protocol (MCP) Specification — BloodPulse Website

## 1. Architectural Status: N/A by Design
Model Context Protocol (MCP) integration is **N/A by design for the production website runtime** (`package.json`, `src/main.js`).

---

## 2. Exact Architectural Boundary
- **Zero Production MCP Infrastructure**: The production build bundle (`dist/`) contains no MCP server processes, client connections, tool definitions, or agent bridges (`package.json`).
- **Client Runtime Purity**: The deployed website is executed purely in standard browser JavaScript engines via GSAP and Lenis (`src/main.js`).
- **PulseAI Feature Representation**: The PulseAI assistant depicted in Scene 11 is showcased exclusively as a static pre-rendered UI screenshot inside the phone chassis (`src/config/screens.js`, commit `7b0ee69`), not an active in-browser model runtime.
- **Development Tooling Distinction**: AI developer assistants may utilize local MCP servers (such as Chrome DevTools MCP or Stitch MCP) during development and auditing, but these tools exist solely on developer workstations and do not bundle into production code.

---

## 3. What Would Change It
Runtime MCP integration would be warranted only if the website was expanded to include:
1. An embedded, browser-based AI chat assistant invoking live external tools (e.g. blood bank queries, hospital routing) via MCP server connections.
2. Direct dynamic MCP orchestration of client-side animation parameters or layout states.

Such features are outside the static storytelling scope established in the Product Requirements Document (`docs/PRD.md#section-5`).

---

## 4. References
- For production architecture, see [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md).
- For non-goals and scope, see [PRD.md](file:///docs/PRD.md).
