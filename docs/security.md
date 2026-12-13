# Security checklist

Run this before finishing any step. Report each item pass/fail.

- [ ] **RLS on all tables.** Every table in `public` has RLS enabled and at least one policy. No table relies on "no policy" by accident.
- [ ] **Students see only own attempts.** `attempts`, `attempt_questions`, `answers` are filtered by owner. Tested with two users.
- [ ] **`is_correct` never leaks during a running attempt.** Not in any query, view, API response, RSC payload, error message or log reachable by a student while `status = 'in_progress'`. `options.is_correct` not selectable by students.
- [ ] **Role read from the database, never from client input.** No role/plan in cookies, JWT claims set by client, form fields, query strings or headers that the server trusts.
- [ ] **Every action re-checks role and plan.** Each server action and route handler authenticates the user and checks role/plan itself. Middleware is not the only guard.
- [ ] **Server-set `ends_at`, late answers rejected.** `ends_at` computed on the server at start. Answer saves and submits after `ends_at` (plus a small grace if documented) are rejected or ignored.
- [ ] **No answering other users' attempts.** Action verifies `attempts.user_id = current user` before any write.
- [ ] **Server-only marking.** Marking, negative marking and score computation run on the server. Client never sends a score or correctness.
- [ ] **Service key server-only.** `SUPABASE_SERVICE_ROLE_KEY` is never prefixed `NEXT_PUBLIC_`, never imported in client components, never logged.
- [ ] **Input validated with Zod** at every action and route boundary, including CSV import rows.
- [ ] **No secrets in repo.** `.env*` ignored except `.env.example`. No keys in code or tests.
- [ ] **Admin routes** `/admin/**` and admin actions require `role = 'admin'` from the database.
- [ ] **Paid content gated** by plan check on the server, not by hiding UI.

## Reporting format
`PASS` or `FAIL` per item with file:line evidence for failures.
