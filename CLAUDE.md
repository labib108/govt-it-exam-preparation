# Bangladesh Bank AD ICT — Live MCQ Exam App

Live MCQ exam site (100 questions, 60 minutes). May become a public subscription site.

## Stack
Next.js App Router + TypeScript, Tailwind, Supabase (Postgres + Auth), Zod, Vitest, Playwright, Vercel (free tier).

## Areas
- `(public)` marketing/site, `(user)` student dashboard at `/dashboard`, `(admin)` at `/admin`.

## Folder rules
- `app/` holds thin routes only: parse input, call a module, render. No business logic.
- `modules/<name>/{domain,actions,queries}` live outside `app/`. Modules: identity, catalog, exam, scoring, analytics.
- Modules talk only through each module's `index.ts`. Never import another module's inner files.
- Dependencies go one way: exam -> catalog, scoring -> exam, analytics -> scoring.
- `shared/` holds cross-cutting code (ui, supabase clients, utils, config).

## Commands
- `npm run dev` — start dev server
- `npm test` — Vitest unit + integration
- `npm run test:e2e` — Playwright
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`

## Standing rules
1. Read `docs/HANDOFF.md` first, every session.
2. Read only the docs the current step needs (see `docs/plan.md`).
3. Do one plan step at a time.
4. Run tests and the security checklist (`docs/security.md`) before finishing.
5. At the end, update `docs/HANDOFF.md` and tick `docs/plan.md`.
6. Never put secrets in client code. The service key is server-only.
7. Ask before changing the database design (`docs/database.md`).

## Non-negotiables
- Server is source of truth for time and marking.
- Correct answers never reach the browser during a running attempt.
- Role and plan are read from the database, never from client input.
