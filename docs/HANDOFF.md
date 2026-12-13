# HANDOFF

**Rule:** update this file at the end of every session so a fresh session can continue with no history. Keep it short and current; overwrite stale items.

## Current step
Step 1 — Foundation is complete and awaiting user review. Next is Step 2 (admin catalog and CSV import), not started. See `docs/plan.md`.


## Done
- Step 1 built in 17 commits (`git log`): Next 16 + TS + Tailwind scaffold, module/shared folders, ESLint module-boundary rules, Vitest, migrations (core tables, RLS, student-safe view `attempt_question_options`), Supabase clients, identity (domain rules, auth actions, guards, `proxy.ts`), theme tokens + fonts, shared UI, route groups, Playwright E2E, GitHub Actions CI.
- Results: lint, typecheck, unit (18), integration (43), E2E (7) all pass locally. Security checklist reported at end of the step.


## In progress
- Nothing.


## Next
1. User reviews Step 1, then start Step 2 (`docs/plan.md`).
2. Decide the open questions below that Step 2 needs (CSV auto-create, language).


## Decisions made
- Stack: Next.js App Router, TS, Tailwind, Supabase, Zod, Vitest, Playwright, Vercel, GitHub Actions.
- Modules talk only via `index.ts`; deps one way: exam -> catalog, scoring -> exam, analytics -> scoring.
- Permissions enforced in middleware, server code, and RLS.
- Roles: admin | student. Plans: free | paid. Attempt status: running | submitted | auto_submitted.
- Live attempt: 100 questions, 60 minutes, subject mix per template, negative mark per template.
- Expired attempts auto-submit when next opened or listed.
- UI: flat, white, single blue accent, no gradients; Noto Sans Bengali for Bangla; white admin sidebar.
- Git: one commit per feature, Conventional Commits, tests pass before commit (`docs/git.md`). Repo not yet initialised; Step 1 runs `git init`.
- Build order: 1 foundation, 2 admin catalog, 3 exam engine + screen, 4 scoring + dashboard, 5 public + polish, 6 deploy. Stop after each step.

- Next 16 renamed middleware to `proxy.ts` (exports `proxy`). `cacheComponents` is on: anything reading cookies renders under `<Suspense>`; layouts use gate components with `await connection()`.
- Students never read `questions`/`options` directly; they use view `attempt_question_options` (no `is_correct`, no explanation). `answers.is_correct` is not selectable by clients (column grants); review data comes from a server query with the service role.
- Clients can write only `profiles.name` and `answers` (own running attempt before `ends_at`). Attempts, attempt_questions, marking: service role only.
- "Exactly one correct option": DB enforces at most one (partial unique index); "at least one" must be checked in the Step 2 catalog action. `subject_mix` sum check is also app-side.
- Default `negative_mark` set to 0.25 in the schema.
- Integration/E2E tests default to the public local-stack demo keys and refuse non-local URLs. E2E runs on port 3400 (3100 is in a Windows reserved range). `.env.local` points at a hosted project; tests override it.


## Open questions
- Persist question flags in DB (needs an `answers` column or table; requires approval) or keep browser-only?
- CSV import: auto-create missing subjects/topics or reject?
- Question language: English only or Bangla too?
- Payment provider for later subscriptions.

## Known issues
- Vitest sometimes printed "failed to find the runner/suite" on the first run of a newly created test file; it passed on reruns and I could not reproduce it. Watch CI.
- The CI workflow has not been run (no push yet).
- Untracked, not mine, left unstaged: `.agents/`, `.claude/skills/supabase*`, `AGENTS.md`, `skills-lock.json`.
- `npx supabase init` created `supabase/config.jsonc` (new CLI format), committed as is.


## Commands to resume
```
npm install
npm run dev
npm test
npm run test:e2e
npm run lint
npm run typecheck
npx supabase start
```

## Last updated
2026-12-14 — Step 1 complete.
