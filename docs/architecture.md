# Architecture

## Goals
Reliable live exam for many students at once, strict server-side control of time and marking, free-tier hosting.

## Layers
- **Routes (`app/`)**: thin. Route groups `(public)`, `(user)` -> `/dashboard`, `(admin)` -> `/admin`. A route validates input with Zod, calls a module action/query, renders the result.
- **Modules (`modules/<name>/`)**: each has `domain/` (pure types and rules, no I/O), `actions/` (mutations, server actions), `queries/` (reads), and an `index.ts` as the only public surface.
- **Shared (`shared/`)**: `ui/` components, `supabase/` clients (browser, server, admin), `lib/` helpers, `config/`.
- **Middleware**: refreshes the Supabase session and gates `/dashboard` and `/admin`. It is a first gate only; every action re-checks role and plan.

## Modules
| Module | Owns |
|---|---|
| identity | profiles, sign-in, role and plan lookups, guards |
| catalog | subjects, topics, questions, options, CSV import, exam templates |
| exam | attempts, attempt_questions, answers, timer, autosave, submit |
| scoring | marking, negative marking, result computation |
| analytics | per-student and per-topic stats built from scoring output |

## Dependency direction
exam -> catalog, scoring -> exam, analytics -> scoring. identity is usable by all. No cycles. Cross-module calls go through `index.ts` only.

## Data flow: live exam
1. Student starts an attempt. Server selects questions per template, writes `attempt_questions`, sets `started_at` and `ends_at`.
2. Browser receives question text and options only (no `is_correct`).
3. Browser autosaves each answer through a server action. Server rejects it if `now() > ends_at` or the attempt is not the caller's.
4. Submit (or expiry) triggers server-only marking in scoring. Result stored, then shown.

## Supabase clients
- Browser client: anon key, subject to RLS.
- Server client: user session, subject to RLS.
- Admin (service role) client: server-only, used for marking and imports, never imported from client code.

## Deployment
Vercel for the app, Supabase free project for DB and Auth. Env vars set in Vercel, never committed.
