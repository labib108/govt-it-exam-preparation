# Plan

Do one step at a time. Tick boxes when done. Update `docs/HANDOFF.md` after each step.

## Step 1 — Foundation
**Goal:** project structure, DB, auth, route protection, theme.
**Read:** architecture.md, database.md, security.md, ui.md
- [ ] Next.js + TS + Tailwind scaffold, folder structure (`app/`, `modules/*`, `shared/`)
- [ ] ESLint rule/boundary check for module imports (index-only, one-way deps)
- [ ] Supabase migrations: all tables + RLS + policies
- [ ] Auth (sign up, sign in, sign out) with profiles row on signup
- [ ] Middleware: session refresh, gate `/dashboard` and `/admin`
- [ ] Role guards reading role/plan from DB (`identity` module)
- [ ] Theme tokens in Tailwind + base components
**Done when:** migrations apply clean; RLS tests pass; student cannot open `/admin`; tokens used with no hardcoded hex; lint, typecheck, tests green.

## Step 2 — Admin catalog and CSV import
**Goal:** admin manages subjects, topics, questions, options, templates; bulk import.
**Read:** database.md, security.md, ui.md
- [ ] Admin CRUD: subjects, topics
- [ ] Question + options editor (one correct enforced)
- [ ] CSV import with Zod row validation, error report, dry run
- [ ] Exam template editor (subject mix sums to 100)
**Done when:** admin imports a sample CSV; invalid rows reported; non-admin actions rejected; tests green.

## Step 3a — Exam start, timer, autosave
**Goal:** server-driven attempt lifecycle.
**Read:** exam-rules.md, database.md, security.md
- [ ] Start attempt: selection by subject mix, freeze `attempt_questions`, set `ends_at`
- [ ] Query returning questions without `is_correct`
- [ ] Autosave action with ownership, status and `ends_at` checks
- [ ] Resume with remaining time from server
- [ ] Expiry handling
**Done when:** late and cross-user saves rejected in tests; no `is_correct` in any attempt payload; reload resumes correctly.

## Step 3b — Exam screen
**Goal:** usable exam UI.
**Read:** exam-rules.md, ui.md
- [ ] Question view, options, prev/next, question navigator grid
- [ ] Timer display with warning states
- [ ] Save status indicator, offline retry, submit confirm
- [ ] Mobile layout at 360px
**Done when:** Playwright start-answer-reload-submit flow passes; UI review passes.

## Step 4 — Scoring, results, student dashboard
**Goal:** server marking, results, history.
**Read:** exam-rules.md, security.md, database.md
- [ ] Marking with negative marking, idempotent, server-only
- [ ] Result page with breakdown and review
- [ ] Dashboard: history, per-subject/topic analytics
**Done when:** marking unit tests cover edge cases; review hidden until finished; analytics correct on seed data.

## Step 5 — Public pages and polish
**Goal:** public site and quality pass.
**Read:** ui.md, security.md
- [ ] Landing, about, pricing/plans, contact
- [ ] Empty/error/loading states, accessibility pass, SEO basics
- [ ] Plan gating for paid templates
**Done when:** Lighthouse a11y high; ui-reviewer passes; plan gating tested.

## Step 6 — Deploy to Vercel
**Goal:** live production.
**Read:** architecture.md, security.md, testing.md
- [ ] Supabase production project, migrations applied
- [ ] Vercel project, env vars set, no secrets in client bundle
- [ ] CI green; smoke E2E on preview
- [ ] Auth redirect URLs and domain configured
**Done when:** production smoke test passes; security checklist passes on production config.
