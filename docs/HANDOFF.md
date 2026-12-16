# HANDOFF

**Rule:** update this file at the end of every session so a fresh session can continue with no history. Keep it short and current; overwrite stale items.

## Current step
Step 7a (UI redesign: design system and admin) is done and waiting for user review. Do not start 7b until the user approves. Step 6 (deploy) is still waiting on the user for the outward actions: push to GitHub (CI has never run), production Supabase project, Vercel project and env vars, Supabase auth redirect URLs. See `docs/plan.md` and the README.
## Done
- Step 1 (foundation) in 17 commits; Step 2 in the commits after `4c56e12` (`git log`).
- Step 2 (plus import history/duplicates/undo, commit `53ec797`): catalog domain (Zod schemas, CSV parser, subject-mix check, name resolver), subjects/topics CRUD, question add/edit/list/delete, CSV import (`/admin/questions/import`, sample at `public/sample-questions.csv`), exam template editor, admin sidebar links, Vercel Analytics in the root layout (user request).
- Migration `20261214000300_save_question.sql`: `save_question` and `import_questions` functions (security invoker, admin-only via RLS). No table changes.
- Results: lint, typecheck, unit (45), integration (109), E2E (12) all pass locally.


- Step 3 (commits `eab002e`, `9e48dd4`, `7315fc3`, `db92be2`): exam domain (selection, timer, palette), lifecycle (`startAttempt`, `saveAnswer`, `submitAttempt`, `expireOverdueAttempts`, `listExams`, `getExamView`), catalog exports for exams (`listPublishedTemplates`, `getPublishedTemplate`, `listActiveQuestionIds`), exam screen (`/exam/[attemptId]`), dashboard start/resume list. No DB change.
- Results: lint, typecheck, unit 60, integration 134, E2E 15 pass locally.


- Step 3 follow-ups (user answers, 2026-12-14): migration `20261214000500_one_running_attempt.sql` (one running attempt per user and template); leaving the exam page submits answered questions (see Decisions); copy, cut, paste and context menu blocked on the exam page.
- Step 4 (commits `5c7cbe0`, `c011045`, `7219c39`): scoring domain (marking, accuracy, weak topics, overview), lazy server marking, `/results/[attemptId]`, dashboard with overview, attempts and weak topics.
- Results: lint, typecheck, unit 77, integration 156, E2E 20 pass locally.

- Step 5 (commits `9b0913f` to `af5dd7e`): migration `20261214000600_notices.sql` (table `notices`); public pages (home, about, syllabus, pricing, notices, contact, free sample mock, robots, sitemap, not-found, error); admin Users (read-only), Notices CRUD, Subscription placeholder; skip link, contrast test, README with Supabase and Vercel guide.
- Results: lint, typecheck, unit 111, integration 177, E2E 39 pass locally. `next build` succeeds.

- Step 6 prep (commits `76de505`, `132ee2a`): security headers in `next.config.ts` (no CSP yet: needs nonces), `scripts/check-bundle.mjs`, `scripts/smoke.mjs`, CI builds with a sentinel service key and runs the bundle check. Local production build: bundle check and smoke test pass.

- Step 7a: shadcn/ui in `shared/ui` (tokens mapped in `app/globals.css`), shared composites, admin shell and every admin resource as list + `/new` + `/[id]/edit`. No migration. New: bulk delete actions (`modules/catalog/actions/bulk.ts`), `listQuestions` filters/sort, count queries (`getCatalogCounts`, `countStudents`, `countAttempts`), component rules in `docs/ui.md`, index in `docs/components.md`, `/dev/components`.
- Results (7a): lint, typecheck, unit 119, integration 187, E2E 42 pass locally; `next build` and `npm run check:bundle` pass; `/dev/components` returns 404 under `next start`.
- Exam template kinds (2026-12-15, commits `4af6a77`, `bd794bb`, `0ea6411`, `b53475b`, `bde9547`): `exam_templates.kind` ('topic_wise', 'subject_random', 'subject_custom', 'legacy_mix') and `config` jsonb (migration `20261214000900_template_kinds.sql`; shapes in `docs/database.md`). `selectForTemplate` and `splitProportional` in `modules/exam/domain/selection.ts`; `listPools` in `modules/catalog/queries/exam-source.ts`; `saveTemplate` checks topics belong to the subject and hold enough active questions; admin form has a type select. Old templates stay `legacy_mix` (the old mix has no topic data, so they could not become subject_custom).
- Results: lint, typecheck, unit 140, integration 208, E2E 43 pass locally.
- Production (user authorized): migrations 500 to 900 applied; admin account seeded; CSV import runs in 200-row batches (`p_import_id`, migrations 700 and 800).

## In progress
- Nothing.


## Next
0. User reviews 7c. Legacy adapters (`legacy-card`, `legacy-fields`) and `buttonClass()` are gone. Public header nav has CSE Job Preparation and Circular as "Coming soon" placeholders; Question Bank (`/question-bank`) lists the Question Bank subject topics as exam names, the Exam button goes to `/dashboard/exams/question-bank` (proxy sends logged-out visitors to login) (`ComingSoon`); fill them when content exists. No Open Graph image yet.
1. User reviews Step 5, then start Step 6 (`docs/plan.md`). CI has never run: push first and watch it.
2. Open items below (sample question leak, rate limits).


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


- CSV import: invalid rows or unknown subject/topic block the whole file (reported by line, never auto-created). Duplicates are skipped, not errors. Question text is plain Unicode, so Bangla works.
- Questions used in attempts cannot be deleted (FK restrict): admins deactivate. Templates with attempts: unpublish.
- `ActionForm` submits via a transition (not the `action` prop) so React does not reset typed values after an error.
- Admin actions are tested in `tests/integration/catalog-*.test.ts` with only the session client mocked (`tests/integration/mock-session.ts`); the DB is real.


- Answered by the user: CSV import rejects unknown subject/topic (current behavior, confirmed). Question flags stay browser-only (no DB change). Payments are skipped for now; every user stays on the free plan by default.
- Language (user answer, 2026-12-14): no language field. Question text is stored and shown exactly as entered; it may be English, Bangla or mixed on one line. No conversion. Noto Sans Bengali is already in the font stack.

- Import history (user request, 2026-12-14): table `imports` + `questions.import_id`. A duplicate = same `question_key()` text (lower case, whitespace collapsed) anywhere in the bank (any topic, earlier imports, manual) or earlier in the file. Preview (`find_duplicates`) says where it lives; `import_questions` skips duplicates in SQL; `undo_import` deletes the import's questions, keeps the history row (status `undone`), and is refused if any question is used in an attempt. Undone text can be imported again. `docs/database.md` updated.
- Import page is a two-step form (Preview, then Import N new). Server re-checks everything on import.

- Exam rules (Step 3): answers save through the session client (RLS plus composite FKs enforce the rules again). Clients may only update `answers.chosen_option_id`, so saving is update-then-insert, not upsert. Attempt start, expiry and submit use the service role after `requireUser`. Flags live in browser localStorage. A refresh resets the current question to 1 (answers, flags, timer persist).
- Pages that read the session and the clock wrap an inner async component in `<Suspense>` and call `await connection()` first (see dashboard and exam pages).
- E2E builds into `.next-e2e` (`NEXT_DIST_DIR`) so it runs beside `npm run dev`.

- Leaving the exam (user answer): a refresh or leave with at least one answered question warns first (own popup for F5 and Ctrl+R, the browser's native dialog otherwise) and submits the answered questions; with no answer nothing is submitted and the attempt stays running. Done by `POST /api/exam/[attemptId]/leave` (`leaveAttempt`), sent with `sendBeacon` on pagehide, so the next page load can briefly show the exam before the request lands. Links inside the app (header logo) do not warn yet. Copying is blocked client-side only; it cannot stop screenshots.
- Marking (Step 4): scoring may not be called by exam, so marking runs lazily the first time a finished attempt is read (`getResult`, `getDashboard`), once (totals written only while `score is null`), and also covers auto-submitted attempts. Score = correct minus wrong times the template's negative mark, rounded to 2 decimals. Accuracy counts skipped questions against the percent. Weak topics need at least 3 asked questions.
- Next fetch memoization: the same Supabase GET twice in one render returns the first response. After writing, do not re-read in the same render; use the values you wrote.

- Step 5 answers (user): add `notices` table; sample mock = 10 random questions marked on the server (stateless, signed token); admin Users is read-only. Payments still skipped. Logged-out pages read published notices and syllabus names on the server with the service role (anon has no grants).
- Exam never reads catalog tables: review data comes from catalog `getQuestionDetails` (service role, includes `is_correct`; caller must have verified the finished attempt). The leave route refuses cross-site requests (`Origin` check). `/api/exam` is also guarded in the proxy.

- UI (7a): admin routes moved: `/admin/questions/import` is now `/admin/imports/new`, history at `/admin/imports`, topics at `/admin/topics`; edit pages are `/[id]/edit`. Saves redirect to the list with `?saved=1` (FlashToast shows the toast); "Save & add another" sends `intent=another` and returns a message instead of redirecting. Delete (row and bulk) goes through `deleteSubjects/Topics/Questions/Templates/Notices(ids)` (admin only, max 200, all or nothing). Users are read-only (list + detail view, no create/edit, because roles and plans must not change). Question text stays plain text (no rich HTML) with a live preview. Lists use the URL (`q`, filters, `sort`, `dir`, `page`, `size`); small tables are paged in memory on the server (`shared/utils/list-params.ts`), questions in the database. Use TanStack Table v8 (v9 is the npm default and has a different API). Admin base text is 14px via `text-sm` on the shell; user and public pages stay 16px until 7b/7c.
- UI (7b): student area is `app/(user)/(portal)` (DashboardLayout, "Study" group: Overview, My attempts) plus `app/(user)/exam` with its own gate and `ExamLayout` (no sidebar). URLs unchanged; `/dashboard/attempts` is new (DataTable, in-memory paging via `scoring.pageAttempts`). Result page uses StatCards, `AccuracyTable` and review cards with Badges. At <lg the exam palette and Submit button live in a Sheet ("Question palette" button); E2E opens it first (`openPalette`). Submit and leave prompts are `ConfirmDialog` (`tone="default"`, custom labels). `getExamView` now also filters `user_id`. Client tables cannot import `@/modules/scoring` values (server-only): `pageAttempts` returns `statusLabel`/`statusTone` ready-made.
## Open questions
- Sample mock can be scripted to harvest every active question with its answer (10 per page load, no limit). Options: add `questions.is_sample` (DB change) and sample only those; rate-limit `/sample-mock` at the edge (Vercel firewall). Ask the user before changing the DB.
- Later UI polish from the review, not done: Bangla text is not marked `lang="bn"`, palette cell border contrast (spec tension).

## Known issues
- E2E needs Docker Desktop running (local Supabase). If Playwright shows ENOENT in `test-results/.playwright-artifacts`, rerun with `--trace off`.
- Dev server logs `Date.now()` prerender warnings on admin routes during E2E; tests pass and `next build` succeeds.
- Local Node is v26 (CI uses 22). Vitest sometimes prints (it shows right after files change; rerun once, sometimes twice; `rm -rf node_modules/.vite` helps at times) "Vitest failed to find the runner/suite" on the first run after new test files are added (all files fail); an immediate rerun passes. Not reproducible on demand, cold cache does not trigger it, and `pool: "forks"` did not remove it for integration. Never masked with retries. Watch CI.
- CI workflow has not been run (no push yet).
- Untracked, not ours, left unstaged: `.agents/`, `.claude/skills/supabase*`, `AGENTS.md`, `skills-lock.json`.
- `exam_templates.subject_mix` is not checked against available question counts; Step 3 selection must error when a subject is short.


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

- UI (7c): public site uses `PublicLayout` (promo bar, `SiteHeader`, footer) and `AuthLayout`; `pageMetadata()` in `shared/config/seo.ts` sets canonical and Open Graph per page; `SiteHeader` sits in Suspense because it calls `usePathname()`.

## Last updated
2026-12-15 — Step 7c complete (public site). Step 7 (UI redesign) is done. Next: user review, then Step 6 deploy.
