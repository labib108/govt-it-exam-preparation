---
name: start-step
description: Start the next plan step. Reads HANDOFF and plan, does exactly one step, tests, updates docs.
---

# start-step

1. Read `docs/HANDOFF.md` and `docs/plan.md`.
2. Pick the first unticked step (or the one named by the user). State it in one line.
3. Read only the docs listed under that step.
4. Implement that step only. Do not start the next one.
5. Write or update tests (use `write-tests`).
6. Run `npm run lint`, `npm run typecheck`, `npm test`.
7. Run `security-review`. Fix failures.
8. Tick done items in `docs/plan.md`.
9. Run `end-session`.
