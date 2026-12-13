---
name: add-migration
description: Add a new Supabase migration with RLS enabled, policies, and a policy test.
---

# add-migration

1. Read `docs/database.md` and `.claude/rules/database.md`. If the change alters the design, ask the user first.
2. Create the file: `npx supabase migration new <short_name>`.
3. Write SQL: table or change, FK indexes, `enable row level security`, explicit policies.
4. Add a policy test: two students and one admin; assert allowed and forbidden reads and writes.
5. Apply locally: `npx supabase db reset`. Run `npm test`.
6. Update `docs/database.md` to match.
7. Never edit an already applied migration.
