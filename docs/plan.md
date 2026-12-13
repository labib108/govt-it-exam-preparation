# Plan

Finish one step, then stop and show the user before the next. Each step ends with: tests written and run, security checklist reported pass/fail, HANDOFF updated, boxes ticked.

**Commits:** each checkbox group below that is a distinct feature gets its own commit (see `docs/git.md`). Commit after the feature's tests pass, then move on. Step 1 starts with `git init` and a first commit of the scaffolding.

## Step 1 — Foundation
**Goal:** structure, DB with RLS, auth, middleware, role guards, empty pages, theme.
**Read:** architecture.md, database.md, security.md, ui.md, testing.md
- [x] `git init` and first commit of scaffolding docs
- [x] Next.js + TS + Tailwind scaffold; folders `app/`, `modules/*`, `shared/`
- [x] Lint rule for module boundaries (index-only imports, one-way deps)
- [x] Migrations for all tables with RLS and policies; view/query that hides `is_correct`
- [x] Supabase auth (sign up, login, logout); profile row created on signup
- [x] Middleware (Next 16 `proxy.ts`): session refresh, redirects for `/dashboard` and `/admin`
- [x] Role and plan guards in `identity` (read from `profiles`)
- [x] Empty pages for (public), (user), (admin) with layouts (white sidebar for admin)
- [x] Theme tokens in Tailwind; Inter + Noto Sans Bengali
- [x] Vitest setup; permission helper unit tests; RLS integration tests; E2E redirect tests
- [x] GitHub Actions workflow
**Done when:** migrations apply clean; RLS tests pass (cross-user read, role/plan change, student write blocked); logged-out and student redirects work; no hard-coded hex; lint, typecheck, tests green; security checklist reported.

## Step 2 — Admin catalog and CSV import
**Goal:** admin manages subjects, topics, questions with 4 options, templates, CSV import.
**Read:** database.md, security.md, ui.md, testing.md
- [x] Subjects and topics CRUD
- [x] Question add/edit with 4 options, one correct
- [x] CSV import: `subject, topic, question, A, B, C, D, correct, explanation`; Zod row validation, error report, creates missing subject/topic only if decided
- [x] Exam template editor (subject mix must sum to total questions; required plan)
- [x] Tests: CSV parser unit tests; admin-only actions; E2E admin adds question and imports CSV
**Done when:** sample CSV imports; invalid rows reported; student calling admin action rejected; checklist reported.

## Step 3 — Exam engine and exam screen
**Goal:** server-driven attempt lifecycle plus exam UI.
**Read:** exam-rules.md, database.md, security.md, ui.md, testing.md
- [ ] Start attempt: plan check, selection by subject mix, freeze `attempt_questions`, server `ends_at`
- [ ] Query returning questions without `is_correct`
- [ ] Immediate answer save with all rejection rules; resume after refresh
- [ ] Auto-submit of expired attempts on open or list
- [ ] Exam screen: countdown, palette (answered/unanswered/flagged/current), next/previous, flag, submit with confirmation
- [ ] Tests: selection, timer, late answer, freeze and resume, auto-submit, `is_correct` absence; E2E refresh mid-exam
**Done when:** all exam tests green; mobile 360px usable; checklist reported.

## Step 4 — Scoring, results, student dashboard
**Goal:** server marking, result page, history, weak topics.
**Read:** exam-rules.md, security.md, database.md, testing.md
- [ ] Marking with negative mark; totals; idempotent
- [ ] Result page: score, correct/wrong/skipped, per-subject and per-topic accuracy, every question with explanation
- [ ] Dashboard: overview, My attempts, weak topics
- [ ] Tests: marking and accuracy unit tests; review hidden until finished; E2E full exam to result
**Done when:** tests green; checklist reported.

## Step 5 — Public pages and polish
**Goal:** SEO public site and quality pass.
**Read:** ui.md, security.md
- [ ] Home, About, Syllabus, Pricing, Free sample mock, Notices/Blog, Contact, Login, Sign up (server-rendered, metadata)
- [ ] Admin: Users, Site pages and notices; Subscription page placeholder
- [ ] Empty, error, loading states; accessibility and contrast pass
- [ ] README: create Supabase project, run migrations, env vars, deploy to Vercel
**Done when:** ui-reviewer passes; E2E sample mock works for visitors; checklist reported.

## Step 6 — Deploy to Vercel
**Goal:** live production.
**Read:** architecture.md, security.md, testing.md
- [ ] Production Supabase project, migrations applied
- [ ] Vercel project with env vars; confirm no secret in client bundle
- [ ] CI green; smoke test on deployed URL
- [ ] Auth redirect URLs configured
**Done when:** production smoke test passes; checklist passes on production config.
