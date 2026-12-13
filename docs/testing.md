# Testing

## Layers
- **Unit (Vitest)**: pure `domain/` code: selection, timer math, marking, negative marking, CSV row validation, Zod schemas. Fast, no network.
- **Integration (Vitest + local Supabase)**: RLS policies and server actions against a real local Postgres. Every table needs tests with at least two users plus an admin.
- **E2E (Playwright)**: main flows only.
- **CI**: GitHub Actions on every push and PR runs lint, typecheck, unit, integration, and E2E.

## Must-have RLS tests
- Student A cannot read or write student B's attempts, attempt_questions, answers.
- Student cannot read `options.is_correct` or `answers.is_correct` while the attempt is in progress.
- Student cannot update own `role` or `plan`.
- Answer insert after `ends_at` is rejected.
- Non-admin cannot write catalog tables.

## Must-have E2E flows
1. Sign up / sign in, land on `/dashboard`.
2. Non-admin hitting `/admin` is blocked.
3. Admin imports CSV questions.
4. Student starts exam, answers, reloads and resumes with correct remaining time.
5. Timer expiry auto-submits and shows result.
6. Result shows score with negative marking and per-question review.

## Rules
- Test names describe behavior. One behavior per test.
- No real secrets; use local Supabase keys from `supabase status`.
- Seed data lives in `supabase/seed.sql` or test factories, never in app code.
- Fix flaky tests, do not retry-mask them.
- New module code ships with tests in the same change.

## Commands
`npm test`, `npm run test:e2e`, `npm run lint`, `npm run typecheck`.
