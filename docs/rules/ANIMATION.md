# Motion rules
Full approved list is in docs/ANIMATIONS.md if present; newest section wins. If it is missing, do not invent animations; ask.
- Fast and light. CSS transform/opacity first; GSAP for sequences.
- One shared motion token file (durations, easings) and shared components.
- Always honor prefers-reduced-motion: no flight, bounce or loop; simple fade only.
- Never delay an emergency action.
- Signature effects: ECG pulse and liquid blood flow.
- Nav active pill flows like liquid; in-page tabs use a pulse underline.
- Buttons press down and up. Count-up numbers only (no slot glitch).
- Success color is soft blue.
- Home intro: first visit only, 1-2 s, tap to skip.
- Red smoke very light; off on form, report and map pages.
- Animate no width/height/top/left. Stop loops when off screen; kill ScrollTriggers on teardown.
- Butterfly: scroll-driven movement, wings always flap slowly, no text inside story scenes.
