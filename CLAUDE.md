# Bangladesh Bank AD ICT — Live MCQ Exam App

Live MCQ exam (100 questions, 60 minutes). May become a public subscription site: keep it clean and extensible.

## Stack
Next.js App Router + TypeScript, Tailwind, Supabase (Postgres + Auth), Zod, Vitest, Playwright, Vercel (free), GitHub Actions CI.

## Areas (route groups in `app/`)
- `(public)`: SEO pages, login, sign up. `(user)`: `/dashboard`, role student. `(admin)`: `/admin`, role admin.

## Folder rules
- `app/` holds routes and layouts only, thin. No business logic.
- `modules/<name>/{domain,actions,queries}` outside `app/`. `domain` is pure (no framework code). Modules: identity, catalog, exam, scoring, analytics.
- Modules talk only through each module's `index.ts`, never through another module's tables.
- Dependencies one way: exam -> catalog, scoring -> exam, analytics -> scoring.
- `shared/` holds utilities, types, config, ui, supabase clients.

## Commands
`npm run dev` · `npm test` · `npm run test:e2e` · `npm run lint` · `npm run typecheck`

## Standing rules
1. Read `docs/HANDOFF.md` first every session.
2. Read only the docs the current step needs (listed in `docs/plan.md`).
3. Do one plan step at a time. When it is done, stop and show the user before the next step.
4. Write tests with the step. Run all tests and the security checklist (`docs/security.md`) before finishing. Report pass/fail honestly; fix failures before moving on.
5. Update `docs/HANDOFF.md` and tick `docs/plan.md` at the end.
6. Never put secrets in client code. The service-role key is server-only.
7. Ask before changing the database design (`docs/database.md`).
8. Permissions are enforced in three places: middleware, server code (every action and query), RLS.
9. Theme colors live only in Tailwind tokens. Never hard-code hex elsewhere.
10. One commit per feature (see `docs/git.md`). Commit only after that feature's tests pass. Never bundle features. Never commit secrets or `.env*`.
11. UI commits start with an icon (`🎨 feat(ui): ...`, `💄` for style tweaks).
12. Commit messages and PR text must NOT include `Co-Authored-By: Claude` or any AI attribution. Follow the commit rules in `docs/git.md`.
13. UI follows the COMPONENT RULES in `docs/ui.md` (global, feature, page-local levels). Reuse first; keep `docs/components.md` current.
14. Never push without a passing `npm run build` first. Run it right before every push, report the result, and fix failures before pushing.
