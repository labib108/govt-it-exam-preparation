# Database

Postgres on Supabase. Migrations in `supabase/migrations/`. RLS enabled on every table. Ask the user before changing this design.

## Tables

### profiles
`id uuid PK` (= auth.users.id), `name text`, `role text` ('admin' | 'student', default 'student'), `plan text` ('free' | 'paid', default 'free'), `created_at`.

### subjects
`id uuid PK`, `name text unique` (e.g. ICT, English, Math, Bangla, GK), `sort_order int`, `created_at`.

### topics
`id uuid PK`, `subject_id uuid FK -> subjects`, `name text` (e.g. Networking under ICT), unique (`subject_id`, `name`).

### questions
`id uuid PK`, `topic_id uuid FK -> topics`, `text text`, `difficulty smallint`, `explanation text`, `source text null`, `exam_tag text null`, `is_active bool default true`, `import_id uuid FK -> imports null` (null = added by hand), `created_at`.

### imports
`id uuid PK`, `file_name text`, `created_by uuid FK -> profiles null`, `total_rows int`, `imported_count int`, `duplicate_count int`, `status text` ('active' | 'undone'), `undone_at timestamptz null`, `created_at`. One row per CSV import. Admin only; never deleted (undo sets `status = 'undone'`).

### options
`id uuid PK`, `question_id uuid FK -> questions` (cascade), `label text` (A-D), `text text`, `is_correct bool`. Exactly one correct per question.

### exam_templates
`id uuid PK`, `name text`, `duration_minutes int`, `total_questions int`, `negative_mark numeric`, `kind text` ('topic_wise' | 'subject_random' | 'subject_custom' | 'legacy_mix', default 'legacy_mix'), `config jsonb` (shape per kind, below), `subject_mix jsonb` (only for `legacy_mix`: subject_id -> count, sums to `total_questions`; `{}` otherwise), `required_plan text` ('free' | 'paid'), `is_published bool`, `created_at`.

Template `config` per kind (`total_questions` is always the stored total):
- `topic_wise`: `{}`. The student picks the topic at start; N random questions from that topic.
- `subject_random`: `{}`. The student picks the subject at start; the total is split across the subject's topics in proportion to topic size (at least 1 per topic with questions), then random questions per topic.
- `subject_custom`: `{ "subject_id": uuid, "topic_counts": { "<topic_id>": n } }`. Counts sum to `total_questions`; random questions per topic.
- `legacy_mix`: the old `subject_mix` map; config is `{}`. Kept so templates made before kinds still start.
Ids and sums are checked in catalog code; the DB checks only the shape.

### attempts
`id uuid PK`, `user_id uuid FK -> profiles`, `template_id uuid FK -> exam_templates`, `started_at timestamptz`, `ends_at timestamptz` (server-set), `submitted_at timestamptz null`, `status text` ('running' | 'submitted' | 'auto_submitted'), score totals: `score numeric null`, `correct_count int null`, `wrong_count int null`, `skipped_count int null`.

### attempt_questions
`id uuid PK`, `attempt_id uuid FK -> attempts`, `question_id uuid FK -> questions`, `position int`, unique (`attempt_id`, `question_id`), unique (`attempt_id`, `position`). Frozen set and order for one attempt.

### answers
`id uuid PK`, `attempt_id uuid FK`, `question_id uuid FK`, `chosen_option_id uuid FK -> options null`, `is_correct bool null` (set only at marking), `answered_at timestamptz`, unique (`attempt_id`, `question_id`).

### notices
`id uuid PK`, `title text`, `slug text unique` (lower case words joined by hyphens), `body text` (plain text, shown as written), `is_published bool default false`, `created_at`. Index on (`is_published`, `created_at`).

## Relations
imports 1-n questions; profiles 1-n attempts; exam_templates 1-n attempts; attempts 1-n attempt_questions; attempts 1-n answers; subjects 1-n topics 1-n questions 1-n options. Answers reference only questions that exist in the attempt's `attempt_questions`.

## RLS policies (in words)
- **profiles**: user reads own row. User may update `name` only; never `role` or `plan`. Admin reads all. Role and plan change only through server-only admin code.
- **subjects, topics, exam_templates**: signed-in users read active/published rows. Only admins insert, update, delete.
- **notices**: admins write; signed-in users read published rows. Logged-out pages read published rows on the server with the service role (anon has no table grants).
- **imports**: admins only (select, insert, update). No deletes.
- **questions, options**: only admins have direct access. Students get question text and options through a server query or a view that omits `options.is_correct`. After an attempt is finished, review data comes from a server query for that student's own attempt.
- **attempts**: student selects own rows only. Inserts and status changes go through server actions. Admin reads all.
- **attempt_questions**: student reads rows of own attempts only. No client writes.
- **answers**: student reads own answers only, with `is_correct` hidden while the attempt is running. Writes only for own attempt, while `status = 'running'`, `now() <= ends_at`, and the question belongs to the attempt. Admin reads all.
- Marking fields (`score`, counts, `answers.is_correct`, status transitions) are written only by server-only code using the service role.
- Role is read from `profiles`, never from client input or editable user metadata.

## Conventions
Snake_case, uuid PKs, `created_at` and `updated_at` on all tables, `created_by uuid FK -> profiles null` on admin-managed tables (`subjects`, `topics`, `questions`, `exam_templates`, `notices`, `imports`; `profiles` has no `created_by`). A trigger sets `created_by` from `auth.uid()` on insert (never from client input; null for service-role writes), keeps it and `created_at` unchanged on update, and bumps `updated_at`. Index every `created_by`, index on every FK and on (`user_id`, `status`). Each migration enables RLS and ships with a policy test.

## Import and duplicates
A duplicate is the same question text after `question_key()` (lower case, trimmed, whitespace collapsed), anywhere in the bank (any topic, any earlier import, added by hand) or earlier in the same file. Functions (security invoker, so RLS keeps them admin-only): `find_duplicates(rows)` for the preview, `import_questions(file, total, rows)` skips duplicates and stamps `import_id`, `undo_import(id)` deletes the import's questions and marks it undone; it is refused if any of them is used in an attempt.

## One running attempt
Partial unique index `attempts_one_running_per_template` on (`user_id`, `template_id`) where `status = 'running'`. A parallel second start fails with 23505 and the server resumes the first attempt.
