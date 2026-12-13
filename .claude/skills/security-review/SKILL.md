---
name: security-review
description: Run the docs/security.md checklist on the current diff and report pass/fail for every item.
---

# security-review

1. Read `docs/security.md`.
2. Get the current diff (`git diff` plus untracked files; if no git, list files changed this step).
3. For each checklist item, inspect code, migrations and tests. Use N/A only if the change cannot affect it.
4. Confirm each item has a test; flag missing tests as FAIL.
5. Report a table: item, PASS/FAIL/N/A, file:line evidence, fix for each FAIL.
6. Do not edit code unless asked. For a deeper audit use the `security-reviewer` agent.
