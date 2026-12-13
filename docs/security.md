# Security checklist

Verify every item and report PASS / FAIL (with file:line for failures) at the end of every step. Each item needs a test.

- [ ] **RLS on every table.** No table is readable or writable without a policy.
- [ ] **Students read only own data.** `attempts`, `attempt_questions`, `answers` filtered by owner. Tested with two students.
- [ ] **Only admins write catalog.** Only admins insert, update, delete subjects, topics, questions, options, exam_templates.
- [ ] **`options.is_correct` never reaches a student while an attempt is running.** Use a server-side query or a view that leaves it out. Also absent from RSC props, responses, errors, logs.
- [ ] **Role read from the database.** From `profiles`, never from client input or editable user metadata. Users cannot change their own role or plan (RLS test).
- [ ] **Every server action and API route checks login, role and plan first**, even if the page is hidden. Test: a student calling an admin route is rejected.
- [ ] **Timer.** `ends_at` set by the server at start. Answers after `ends_at` rejected (test: late answer). An expired running attempt is auto-submitted when next opened or listed.
- [ ] **No cross-user or cross-attempt writes.** A student cannot submit answers for another user's attempt, or for a question not in that attempt.
- [ ] **Server-only marking.** Marking, negative marking and score computed on the server only. Client never sends score or correctness.
- [ ] **Service-role key server-only.** Never `NEXT_PUBLIC_`, never imported in client code, never logged.
- [ ] **Zod validation** at every action and route boundary, including CSV rows.
- [ ] **Middleware** redirects logged-out visitors from `/dashboard` and `/admin`, and non-admins from `/admin`.
- [ ] **Plan gating** enforced on the server: a free user cannot start a paid template.
- [ ] **No secrets in repo.** `.env*` ignored except `.env.example`.

## Required security tests
Student calls admin route; student reads another user's attempt; late answer rejected; student changes own role/plan; student writes a question; `is_correct` absent from running-attempt payload.
