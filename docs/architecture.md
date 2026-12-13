# Architecture

## Goals
Reliable live exam for many students at once, strict server-side control of time and marking, free-tier hosting, clean base for a later subscription site.

## Areas and routes
- **(public)**, server-rendered for SEO: Home, About, Syllabus, Pricing, Free sample mock, Notices/Blog, Contact, Login, Sign up.
- **(user)** under `/dashboard`, role student: Overview, Take exam, My attempts, Result and review, Weak topics, Profile, Subscription.
- **(admin)** under `/admin`, role admin: Overview, Subjects and topics, Questions (add, edit, CSV import), Exam templates, Users, Site pages and notices. Plans and payments come later.

## Permissions: three layers
1. **Middleware**: refreshes the Supabase session. Redirects visitors away from `/dashboard` and `/admin` when not logged in or wrong role.
2. **Server code**: every server action and query re-checks login, role and plan. Hidden menus are never a control.
3. **Database**: RLS on every table (see `database.md`).

Role (admin | student) and plan (free | paid) come from `profiles`. Plan gates which exams can be started.

## Layers
- **Routes (`app/`)**: thin. Parse input with Zod, call a module action/query, render.
- **Modules (`modules/<name>/`)**: `domain/` (pure business rules, no framework code), `actions/` (server actions running use cases), `queries/` (Supabase reads and writes), and `index.ts` as the only public surface. No extra layers.
- **Shared (`shared/`)**: utilities, types, config, `ui/` components, `supabase/` clients (browser, server, admin).

## Modules
| Module | Owns |
|---|---|
| identity | profiles, auth helpers, role/plan lookups, guards, permission helpers |
| catalog | subjects, topics, questions, options, CSV import, exam templates |
| exam | question selection, attempts, attempt_questions, answers, timer, autosave, auto-submit |
| scoring | marking, negative marking, totals, per-subject/topic accuracy |
| analytics | history, weak topics, built from scoring output |

## Dependency direction
exam -> catalog, scoring -> exam, analytics -> scoring. identity usable by all. No cycles. Cross-module calls only through `index.ts`; never read another module's tables.

## Data flow: live exam
1. Student starts an attempt. Server checks plan against the template's required plan, selects questions by subject mix, freezes them in `attempt_questions`, sets `started_at` and `ends_at`.
2. Browser receives questions and options without `is_correct`.
3. Each answer saves to the server immediately. Server rejects it if `now() > ends_at`, the attempt is not the caller's, or the question is not in that attempt.
4. Submit, or expiry detected on next open or list, runs server-only marking in scoring. Result stored, then shown.

## Supabase clients
- Browser client: anon key, subject to RLS.
- Server client: user session, subject to RLS.
- Admin (service role) client: server-only, used for marking and imports. Never imported from client code.

## Deployment
Vercel for the app, Supabase free project for DB and Auth. Env vars set in Vercel, never committed. GitHub Actions runs tests on every push.
