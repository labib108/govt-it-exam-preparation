# Bangladesh Bank AD ICT — Live MCQ Exam

Live MCQ exam app: 100 questions, 60 minutes, server-controlled time and marking.

Stack: Next.js (App Router) + TypeScript, Tailwind, Supabase, Zod, Vitest, Playwright, Vercel.

## Setup

Prerequisites: Node 20+, npm, Docker (for local Supabase), a Supabase account for production.

1. Install dependencies: `npm install`
2. Copy env file: `cp .env.example .env.local` and fill values.
3. Start local Supabase: `npx supabase start`. Copy the printed URL, anon key and service role key into `.env.local`.
4. Apply migrations and seed: `npx supabase db reset`
5. Run the app: `npm run dev` and open http://localhost:3000
6. Create the first admin: sign up, then in the Supabase SQL editor run
   `update profiles set role = 'admin' where id = '<your user id>';`

## Commands
| Command | Purpose |
|---|---|
| `npm run dev` | dev server |
| `npm test` | unit + integration |
| `npm run test:e2e` | Playwright |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Docs
Start with `docs/HANDOFF.md`, then `docs/plan.md`. Architecture, database, security, exam rules, UI and testing live in `docs/`.

## Deploy
Vercel + Supabase. See plan step 6. Set env vars in Vercel; never commit secrets. `SUPABASE_SERVICE_ROLE_KEY` is server-only.
