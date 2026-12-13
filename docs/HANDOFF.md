# HANDOFF

**Rule:** update this file at the end of every session so a fresh session can continue with no history. Keep it short and current; overwrite stale items.

## Current step
Step 1 — Foundation (not started). See `docs/plan.md`.

## Done
- Project scaffolding docs, rules, skills, agents created. No application code yet.

## In progress
- Nothing.

## Next
1. Run `npx create-next-app` (TypeScript, Tailwind, App Router) in the repo root, keeping existing files.
2. Create `modules/{identity,catalog,exam,scoring,analytics}` and `shared/`.
3. Init Supabase locally and write migrations per `docs/database.md`.

## Decisions made
- Stack: Next.js App Router, TS, Tailwind, Supabase, Zod, Vitest, Playwright, Vercel.
- Modules talk only via `index.ts`; deps one way: exam -> catalog, scoring -> exam, analytics -> scoring.
- Exam: 100 questions, 60 minutes, +1 / -0.25 / 0 marking, server owns time and marking.
- UI: flat, white, single blue accent (#1D4ED8), no gradients.

## Open questions
- Exact negative mark value (assumed 0.25).
- Plan tiers and what paid unlocks.
- Question language: English only or Bangla too.
- Payment provider for subscriptions (later).

## Known issues
- None.

## Commands to resume
```
npm install
npm run dev
npm test
npm run lint
npm run typecheck
npx supabase start
```

## Last updated
2026-12-14 — scaffolding created.
