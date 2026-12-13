# Database

Postgres on Supabase. Migrations in `supabase/migrations/`. RLS enabled on every table. Ask before changing this design.

## Tables

### profiles
`id uuid PK` (= auth.users.id), `full_name text`, `role text` ('student' | 'admin', default 'student'), `plan text` ('free' | 'paid', default 'free'), `created_at timestamptz`.

### subjects
`id uuid PK`, `name text unique`, `sort_order int`, `created_at`.

### topics
`id uuid PK`, `subject_id uuid FK -> subjects`, `name text`, unique (`subject_id`, `name`).

### questions
`id uuid PK`, `topic_id uuid FK -> topics`, `body text`, `explanation text null`, `difficulty smallint null`, `is_active bool default true`, `created_at`.

### options
`id uuid PK`, `question_id uuid FK -> questions` (cascade), `label text` (A-D), `body text`, `is_correct bool`. Exactly one correct per question (enforced by constraint or import check).

### exam_templates
`id uuid PK`, `title text`, `question_count int default 100`, `duration_minutes int default 60`, `negative_mark numeric default 0.25`, `subject_mix jsonb` (subject_id -> count), `min_plan text default 'free'`, `is_published bool`, `created_at`.

### attempts
`id uuid PK`, `user_id uuid FK -> profiles`, `template_id uuid FK -> exam_templates`, `status text` ('in_progress' | 'submitted' | 'expired'), `started_at timestamptz`, `ends_at timestamptz` (server-set), `submitted_at timestamptz null`, `score numeric null`, `correct_count int null`, `wrong_count int null`, `unanswered_count int null`.

### attempt_questions
`id uuid PK`, `attempt_id uuid FK -> attempts`, `question_id uuid FK -> questions`, `position int`, unique (`attempt_id`, `question_id`), unique (`attempt_id`, `position`). Frozen snapshot of the selected set.

### answers
`id uuid PK`, `attempt_id uuid FK`, `question_id uuid FK`, `option_id uuid FK -> options null`, `answered_at timestamptz`, `is_correct bool null` (set only at marking), unique (`attempt_id`, `question_id`).

## Relations
profiles 1-n attempts; exam_templates 1-n attempts; attempts 1-n attempt_questions; attempts 1-n answers; subjects 1-n topics 1-n questions 1-n options.

## RLS policies (in words)
- **profiles**: user reads own row. User may update only non-privileged columns of own row (never `role` or `plan`). Admin reads all. Role/plan changes happen server-side only.
- **subjects, topics, exam_templates**: any signed-in user reads published/active rows. Only admin writes.
- **questions, options**: students have no direct read during an attempt. Students get question text and options through a server query or a view that omits `is_correct`. Only admin has full read/write. `options.is_correct` is never selectable by student roles.
- **attempts**: student selects and inserts only own rows (`user_id = auth.uid()`); updates only through server actions. Admin reads all.
- **attempt_questions**: student reads rows of own attempts only. No client writes; server creates them.
- **answers**: student inserts/updates only for own attempt, only while `status = 'in_progress'` and `now() <= ends_at`. Student reads own answers but `is_correct` is hidden until the attempt is submitted or expired. Admin reads all.
- All writes to marking fields (`score`, `is_correct`, status transitions) use server-only code with the service role.

## Conventions
Snake_case, uuid PKs, `created_at` on all tables, indexes on every FK and on (`user_id`, `status`). Each migration enables RLS and ships with a policy test.
