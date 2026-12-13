---
name: start-step
description: Start the next plan step. Reads HANDOFF and plan, builds one feature at a time with tests and one commit each, reports checklist, updates docs, then stops for user review.
---

# start-step

1. Read `docs/HANDOFF.md`, `docs/plan.md` and `docs/git.md`.
2. Pick the first unticked step (or the one the user names). State it in one line.
3. Read only the docs listed under that step.
4. Split the step into features. For each feature, in order:
   1. Implement it only. Ask before changing the database design.
   2. Write its tests (use `write-tests`).
   3. Run `npm run lint`, `npm run typecheck`, `npm test`.
   4. Commit that feature alone (Conventional Commits, explicit paths, no secrets).
5. After all features: run `npm run test:e2e` if the step has E2E, then `security-review`. Fix failures in new commits. Report pass/fail for every checklist item.
6. Tick `docs/plan.md`, run `end-session`, commit docs as `docs:`.
7. Stop. Show the user a summary and the commit list. Wait before the next step.
