---
paths:
  - "**/*.test.*"
  - "e2e/**"
  - "tests/**"
---

# Testing rules

- Write tests with each build step; run all at step end; report results honestly; fix failures before moving on.
- Unit (Vitest): pure `modules/*/domain` only, no network.
- Integration: real local/test Supabase, never a mocked DB for RLS. Use two students and one admin.
- E2E (Playwright): main flows in `docs/testing.md`.
- Assert security outcomes explicitly: forbidden reads return no rows, forbidden writes error.
- Cover boundaries: answer exactly at and after `ends_at`, skipped questions, short subject pool.
- No real keys, no skipped tests, no retry-masked flakiness.
- One behavior per test, named as a sentence.
