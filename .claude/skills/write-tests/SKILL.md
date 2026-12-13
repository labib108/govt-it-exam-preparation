---
name: write-tests
description: Write and run tests for the changed module (unit, RLS integration, or Playwright as fits).
---

# write-tests

1. Identify changed modules from the diff.
2. Read `docs/testing.md` and `.claude/rules/testing.md`.
3. Domain logic -> Vitest unit tests. DB or actions -> integration tests with RLS cases. Main flows -> Playwright.
4. Cover happy path, boundary cases (time at `ends_at`, empty answers) and forbidden access.
5. Run the tests. Fix failures in tests or code as appropriate; report which.
6. Output: files added, tests passing count, gaps left.
