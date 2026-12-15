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
- [x] Start attempt: plan check, selection by subject mix, freeze `attempt_questions`, server `ends_at`
- [x] Query returning questions without `is_correct`
- [x] Immediate answer save with all rejection rules; resume after refresh
- [x] Auto-submit of expired attempts on open or list
- [x] Exam screen: countdown, palette (answered/unanswered/flagged/current), next/previous, flag, submit with confirmation
- [x] Tests: selection, timer, late answer, freeze and resume, auto-submit, `is_correct` absence; E2E refresh mid-exam
**Done when:** all exam tests green; mobile 360px usable; checklist reported.

## Step 4 — Scoring, results, student dashboard
**Goal:** server marking, result page, history, weak topics.
**Read:** exam-rules.md, security.md, database.md, testing.md
- [x] Marking with negative mark; totals; idempotent
- [x] Result page: score, correct/wrong/skipped, per-subject and per-topic accuracy, every question with explanation
- [x] Dashboard: overview, My attempts, weak topics
- [x] Tests: marking and accuracy unit tests; review hidden until finished; E2E full exam to result
**Done when:** tests green; checklist reported.

## Step 5 — Public pages and polish
**Goal:** SEO public site and quality pass.
**Read:** ui.md, security.md
- [x] Home, About, Syllabus, Pricing, Free sample mock, Notices/Blog, Contact, Login, Sign up (server-rendered, metadata)
- [x] Admin: Users, Site pages and notices; Subscription page placeholder
- [x] Empty, error, loading states; accessibility and contrast pass
- [x] README: create Supabase project, run migrations, env vars, deploy to Vercel
**Done when:** ui-reviewer passes; E2E sample mock works for visitors; checklist reported.

## Step 6 — Deploy to Vercel
**Goal:** live production.
**Read:** architecture.md, security.md, testing.md
- [ ] Production Supabase project, migrations applied
- [ ] Vercel project with env vars; confirm no secret in client bundle
- [ ] CI green; smoke test on deployed URL
- [ ] Auth redirect URLs configured
**Done when:** production smoke test passes; checklist passes on production config.
## Exam template kinds (added 2026-12-15)
- [x] Migration `20261214000900_template_kinds.sql`: `kind` and `config` on `exam_templates`; old rows are `legacy_mix`
- [x] Selection: topic wise, subject wise random (proportional split, fresh per attempt), subject wise custom
- [x] Catalog save validates by kind and blocks short topics; start-attempt draws by kind
- [x] Admin form with type select and per-topic counts; tests (unit, RLS, integration, E2E)

## Step 7 — UI redesign
**Goal:** professional UI on shadcn/ui. No change to business logic, database or permissions. Keep the palette (white base, one blue accent, flat, no gradients).
**Read:** ui.md, security.md, testing.md
### 7a — Design system and admin
- [x] ui.md updated first (shadcn, tokens, 14px base, radius 8px, page patterns)
- [x] shadcn/ui installed; tokens mapped to the existing palette; Inter + Noto Sans Bengali
- [x] shared/ui: PageHeader, DataTable, EmptyState, ConfirmDialog, StatCard, FormSection
- [x] Admin shell: collapsible grouped sidebar, top bar with breadcrumb and user menu, mobile Sheet
- [x] Resource pattern: list + `/new` + `/[id]/edit` for subjects, topics, questions, templates, users, notices, imports
- [x] DataTable lists: search, filters, sort, column visibility, server pagination, row actions, bulk delete, empty and loading states
- [x] Question form page (preview, Save and Save & add another); CSV import page with preview and history table
- [x] Dashboard overview with StatCards and recent imports
- [x] E2E updated for new paths; ui-reviewer and security-review run
- [x] Component rules in ui.md, `docs/components.md` index, `/dev/components` page, audit of earlier code
### 7b — User dashboard
- [x] Student shell and sidebar; overview; exam cards; attempts DataTable
- [x] Result page: summary, subject and topic accuracy tables, answer review badges
- [x] Exam screen: sticky header, question area, right palette, mobile Sheet palette
### 7c — Public site
- [ ] Sticky header, promo bar, mobile Sheet menu, footer
- [ ] Home sections (hero to final CTA) with real copy
- [ ] Exams, Syllabus, Question Bank, Pricing, Notices, Contact, About, Login, Sign up
- [ ] Per-page metadata and Open Graph, sitemap, robots, 360px check
