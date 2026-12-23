# PHASE GATE (run only when the user writes "PHASE GATE")
Verify against the phase acceptance criteria in docs/PHASES.md. Fix, then re-verify.
Max 3 attempts per problem, then stop and report. Never delete or weaken a check. Ask before installing anything.
1. npm run build: 0 errors. Browser console: 0 errors. npm run check:release when releasing.
2. Widths 1920, 1366, 1280, 1024, 768, 390, 360: no sideways scroll, overlap or clipped text.
3. Light + dark, EN + BN, text size 90 and 130%.
4. Keyboard, visible focus, reduced motion.
5. Every button and link works.
6. Compare with docs/design-ref screenshot; list differences in px.
7. Secret scan; git diff has only intended files.
8. Budgets: first load < 3 MB, JS < 150 KB gzip, CSS < 20 KB gzip.
Report a yes/no table with command output. Write "not tested" where not tested.
