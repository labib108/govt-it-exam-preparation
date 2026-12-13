# HANDOFF

**Rule:** update this file at the end of every session so a fresh session can continue with no history. Keep it short and current; overwrite stale items.

## Current step
Step 1 — Foundation (not started). See `docs/plan.md`.

## Done
- Scaffolding docs, rules, skills, agents created and aligned to the full product brief. No application code yet.

## In progress
- Nothing.

## Next
1. Scaffold Next.js (TypeScript, Tailwind, App Router) in the repo root, keeping existing files.
2. Create `modules/{identity,catalog,exam,scoring,analytics}` and `shared/`.
3. Init Supabase locally; write migrations per `docs/database.md`.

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

## Open questions
- Default `negative_mark` value (assumed 0.25).
- Persist question flags in DB (needs an `answers` column or table; requires approval) or keep browser-only?
- CSV import: auto-create missing subjects/topics or reject?
- Question language: English only or Bangla too?
- Payment provider for later subscriptions.

## Known issues
- None.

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
2026-12-14 — docs and .claude aligned to the full brief.
