---
paths:
  - "supabase/**"
---

# Database rules

- Ask the user before changing the design in `docs/database.md`; update that doc in the same change.
- One migration per change. Never edit an applied migration; add a new one.
- Every new table: enable RLS and add explicit policies in the same migration. No policy means no access.
- Students read only own `attempts`, `attempt_questions`, `answers`. Only admins write `subjects`, `topics`, `questions`, `options`, `exam_templates`.
- Students never get write access to `profiles.role`, `profiles.plan`, `attempts.ends_at`, score fields, `answers.is_correct`.
- `options.is_correct` is not selectable by students; expose options through a view or server query without it.
- Answer writes allowed only for own running attempt before `ends_at` and for a question in the attempt.
- Index every foreign key. uuid PKs, timestamptz, snake_case.
- Each migration ships with an RLS test (two students plus admin).
