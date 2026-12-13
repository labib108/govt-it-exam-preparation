# Bangladesh Bank AD ICT — Live MCQ Exam

Live MCQ exam app: 100 questions, 60 minutes, server-controlled time and marking. Students take timed mock exams and see results with explanations. Admins manage the question bank, exam templates, notices and see users.

Stack: Next.js (App Router) + TypeScript, Tailwind, Supabase (Postgres + Auth), Zod, Vitest, Playwright, Vercel.

## Run it locally

Prerequisites: Node 22, npm, Docker (for the local Supabase stack).

1. Install: `npm install`
2. Start local Supabase: `npx supabase start`. It prints an API URL, an anon key and a service role key.
3. Copy the env file: `cp .env.example .env.local` and fill it (see [Environment variables](#environment-variables)). For local work use the values printed in step 2.
4. Apply the migrations: `npx supabase db reset`
5. Run the app: `npm run dev` and open http://localhost:3000
6. Make the first admin: sign up in the app, then run this in the Supabase SQL editor (local Studio is at http://127.0.0.1:54323):
   ```sql
   update public.profiles set role = 'admin' where id = '<your user id>';
   ```
   Find the id in Authentication > Users. Log out and in again. Admins land on `/admin`.
7. Add content: in `/admin`, create subjects and topics, then add questions one by one or import a CSV (`/admin/questions/import`, sample file at `public/sample-questions.csv`), then create and publish an exam template. Students then see it on their dashboard.

## Create the Supabase project (production)

1. Create a project at https://supabase.com/dashboard. Pick a region close to your students and save the database password.
2. Link and push the migrations from your machine:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   npx supabase db push
   ```
   Every file in `supabase/migrations` runs once, in order. Row level security is on for every table.
3. In Authentication > Providers, keep Email enabled. For a quick start, turn off "Confirm email"; otherwise set the Site URL and redirect URLs under Authentication > URL Configuration to your site address.
4. From Project settings > API copy the Project URL, the anon key and the service_role key.
5. Make the first admin with the SQL above, using the SQL editor of the hosted project.

## Environment variables

| Name | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | browser + server | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | browser + server | Anon key. Safe for the browser: row level security protects the data |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Bypasses row level security. Never prefix with `NEXT_PUBLIC_`, never commit |
| `NEXT_PUBLIC_SITE_URL` | browser + server | Public address, for example `https://your-site.vercel.app` (sitemap, robots) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | browser + server | Optional. Shown on the Contact page |
| `TEST_SUPABASE_*` | tests only | Optional. Tests default to the local stack and refuse any other URL |

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel choose Add New > Project, import the repository. The Next.js preset needs no build settings.
3. Add the environment variables above (Production and Preview). Use the hosted Supabase values, not the local ones.
4. Deploy. Then set `NEXT_PUBLIC_SITE_URL` to the final address, add that address to the Supabase redirect URLs, and redeploy.
5. Check: the home page loads, the free sample works, sign up and log in work, and an admin can open `/admin`.

Analytics: the Vercel Analytics component is already in the root layout; enable Analytics in the Vercel project to see data.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | dev server |
| `npm test` | unit tests (no database needed) |
| `npm run test:integration` | integration tests against the local Supabase stack |
| `npm run test:e2e` | Playwright end-to-end tests (local stack, own build folder) |
| `npm run lint` | ESLint (also enforces module boundaries) |
| `npm run typecheck` | TypeScript check |

Integration and E2E tests need `npx supabase start` and `npx supabase db reset` first.

If Vitest prints "failed to find the runner" on the first run after files change, run it again. See `docs/HANDOFF.md`.

## How it is built

- Routes live in `app/` (`(public)`, `(user)`, `(admin)`). Logic lives in `modules/<name>` (`identity`, `catalog`, `exam`, `scoring`, `analytics`), used only through each module's `index.ts`.
- Permissions are checked in three places: `proxy.ts`, every server action and query, and row level security.
- Students never read questions or options directly. They get a view without the correct answers, and results only after an attempt ends.

## Docs

Start with `docs/HANDOFF.md`, then `docs/plan.md`. Architecture, database, security, exam rules, UI and testing live in `docs/`.
