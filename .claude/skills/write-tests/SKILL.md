---
name: write-tests
description: Write and run unit, integration (RLS) and Playwright tests for the changed module, per docs/testing.md.
---

# write-tests

1. Identify changed modules from the diff; read `docs/testing.md` and `.claude/rules/testing.md`.
2. Pure `domain/` code -> Vitest unit tests (selection, timer, marking, permission helpers).
3. DB and actions -> integration tests against local Supabase (RLS, `is_correct` hidden, freeze/resume, auto-submit, late answer, cross-attempt writes).
4. Main flows -> Playwright (login, exam, redirects, admin CSV, refresh mid-exam).
5. Cover happy path, boundaries and forbidden access.
6. Run the tests. Report honestly: files added, pass/fail counts, gaps. Fix failures before moving on.
