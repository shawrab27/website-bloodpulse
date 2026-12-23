# Stitch MCP rules
- Stitch is the design source. Read only the ONE screen named in the task (list once, then get that screen). Never fetch the whole project.
- Do not generate or edit Stitch screens unless the task says so (credits are limited).
- Frame names: "R## Name - Screen (Desktop)" for desktop.
- Desktop frame 1440, phone 390. Sizes come from DESIGN_SYSTEM.md.
- Save the screenshot to docs/design-ref/<frame>.png and reuse it; do not fetch it again.
- Do not paste Stitch HTML into the project. Rebuild with shared components and variables.
- Placeholder names, numbers and images from Stitch must not ship.
- If Stitch conflicts with a locked rule in AGENTS.md, the locked rule wins; report it.
- If the MCP call fails, STOP and report. Do not guess the design.
