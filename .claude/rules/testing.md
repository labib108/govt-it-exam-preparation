---
paths:
  - "**/*.test.*"
---

# Testing rules

- One behavior per test; name it as a sentence.
- Unit tests cover pure domain code only, no network.
- RLS tests use at least two students and one admin against local Supabase.
- Never use real keys; use local Supabase keys.
- Do not mock the database in RLS tests.
- No skipped or retry-masked tests. Fix flakiness.
- Assert security outcomes explicitly: forbidden reads return no rows, forbidden writes error.
- See `docs/testing.md`.
