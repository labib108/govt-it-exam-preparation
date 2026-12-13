---
paths:
  - "supabase/migrations/**"
---

# Database rules

- Ask the user before changing the design in `docs/database.md`; update that doc in the same change.
- One migration per change, timestamped, never edit an applied migration. Add a new one.
- Every new table: `alter table ... enable row level security` plus explicit policies in the same migration.
- Policies are least privilege: own rows for students, admin by `profiles.role`, no policy means no access.
- Students must never get write access to `profiles.role`, `profiles.plan`, `attempts.score`, `attempts.ends_at`, `answers.is_correct`.
- Add indexes on every foreign key.
- Each migration ships with a policy test (two users plus admin).
- Use `uuid` PKs, `timestamptz`, snake_case.
