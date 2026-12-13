---
name: security-review
description: Run the docs/security.md checklist on the current diff and report pass/fail per item.
---

# security-review

1. Read `docs/security.md`.
2. Get the current diff (`git diff` and untracked files).
3. For each checklist item, inspect the changed code and migrations. Mark N/A only if the diff cannot affect it.
4. Report `PASS`, `FAIL` or `N/A` per item. Give file:line for each FAIL and the fix.
5. Do not edit code unless asked. For deeper audit use the `security-reviewer` agent.
