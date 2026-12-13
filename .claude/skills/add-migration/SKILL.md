---
name: add-migration
description: Add a Supabase migration with RLS, policies, and an RLS integration test.
---

# add-migration

1. Read `docs/database.md` and `.claude/rules/database.md`. If the change alters the design, ask the user first.
2. Create: `npx supabase migration new <short_name>`.
3. Write SQL: change, FK indexes, `enable row level security`, explicit policies (students own rows only, admin writes catalog, `is_correct` hidden from students).
4. Add an RLS integration test with two students and one admin: allowed and forbidden reads and writes.
5. Apply locally: `npx supabase db reset`. Run `npm test`.
6. Update `docs/database.md` to match.
7. Never edit an already applied migration.
