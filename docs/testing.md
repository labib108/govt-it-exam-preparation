# Testing

Write tests together with each build step. Run them all at the end of the step. Report results honestly. Fix failures before moving on.

## 1. Unit tests (Vitest) — `modules/*/domain`
- Question selection: follows subject mix, no duplicates, enough questions per subject (error when short).
- Timer rules: remaining time, expiry, late answers rejected.
- Marking: correct, wrong with negative mark, skipped, totals, per-topic accuracy.
- Permission helpers: role and plan checks.

## 2. Integration tests (local or test Supabase)
- RLS: a student cannot read another user's attempts or answers, cannot write questions, cannot change own role or plan.
- `options.is_correct` is never returned during a running attempt.
- Starting an attempt freezes its questions. Resuming after refresh returns the same set and saved answers.
- An expired running attempt is auto-submitted.
- Also: late answer rejected, answer for a question not in the attempt rejected, student calling an admin action rejected, free user cannot start a paid template.

## 3. End-to-end tests (Playwright)
- Sign up, log in, take a full exam, submit, see the result.
- Logged-out visitor is redirected from `/dashboard` and `/admin`.
- A student opening `/admin` is blocked.
- Admin adds a question and imports a CSV.
- A refresh mid-exam keeps answers and the timer correct.

## CI
GitHub Actions workflow runs lint, typecheck, unit, integration and E2E on every push and pull request. Integration and E2E use a local Supabase started in CI.

## Rules
- Test names describe behavior; one behavior per test.
- No real secrets; use local Supabase keys.
- Do not mock the database in RLS tests.
- Seed data in `supabase/seed.sql` or test factories only.
- Fix flaky tests; never mask with retries.
- Commands: `npm test`, `npm run test:e2e`, `npm run lint`, `npm run typecheck`.
