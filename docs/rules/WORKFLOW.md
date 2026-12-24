# Global workflow (load for EVERY task)
1. Read AGENTS.md, this file, docs/PHASES.md, docs/DECISIONS.md, then only what the task needs. Newest dated decision wins; if unclear, ask.
2. "Continue" = take the first unfinished task in PHASES.md. One phase at a time.
3. Never guess. Check the real code and data first. Missing design, column, asset or decision: ask.
4. Loop: plan (max 8 lines) -> do -> test -> fix -> re-test (max 3 per problem) -> report.
5. Ask before commit, merge, push, deploy, install, delete, migration, or any live data change.
6. Every feature: security checks in docs/SECURITY_TESTING.md, build and tests pass, evidence shown.
7. Clean, small, reusable code. No secrets. No fake numbers: show real data or 0.
8. End: update PHASES.md (status, last commit, next task) so any agent can resume without chat history.
Report: role, changed, evidence, not tested, next task.
