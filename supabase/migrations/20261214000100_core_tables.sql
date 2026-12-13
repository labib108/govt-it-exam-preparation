-- Core tables, RLS and policies. See docs/database.md.
-- Access model: table privileges are granted explicitly (least privilege),
-- RLS policies narrow rows, column grants hide marking fields from students.
-- Marking and attempt lifecycle writes use the service role (server-only code).

-- Nothing is reachable by default; every grant below is deliberate.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  role text not null default 'student' check (role in ('admin', 'student')),
  plan text not null default 'free' check (plan in ('free', 'paid')),
  created_at timestamptz not null default now()
);

-- Reads the caller's role from profiles (never from JWT or user metadata).
-- security definer so policies on profiles do not recurse.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, service_role;

-- Profile row on signup. Role and plan are always the defaults here.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''));
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));
create policy profiles_select_admin on public.profiles
  for select to authenticated
  using (public.is_admin());
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

grant select on public.profiles to authenticated;
-- Column-level: users may change `name` only, never role or plan.
grant update (name) on public.profiles to authenticated;

-- ----------------------------------------------------------------- subjects
create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------- topics
create table public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete restrict,
  name text not null,
  created_at timestamptz not null default now(),
  unique (subject_id, name)
);
create index topics_subject_id_idx on public.topics (subject_id);

-- ---------------------------------------------------------------- questions
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete restrict,
  text text not null,
  difficulty smallint not null default 2 check (difficulty between 1 and 3),
  explanation text not null default '',
  source text,
  exam_tag text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index questions_topic_id_idx on public.questions (topic_id);

-- ------------------------------------------------------------------ options
create table public.options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  label text not null check (label in ('A', 'B', 'C', 'D')),
  text text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now(),
  unique (question_id, label),
  -- lets answers prove the chosen option belongs to the question
  unique (id, question_id)
);
create index options_question_id_idx on public.options (question_id);
-- At most one correct option per question. "At least one" is checked by the
-- catalog action that saves a question with its four options.
create unique index options_one_correct_per_question
  on public.options (question_id) where is_correct;

-- catalog tables: signed-in read (subjects, topics), admin-only write
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.options enable row level security;

create policy subjects_select on public.subjects
  for select to authenticated using (true);
create policy topics_select on public.topics
  for select to authenticated using (true);
create policy subjects_admin_write on public.subjects
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy topics_admin_write on public.topics
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Students never read questions or options directly (is_correct would leak).
create policy questions_admin_all on public.questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy options_admin_all on public.options
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.subjects to authenticated;
grant select, insert, update, delete on public.topics to authenticated;
grant select, insert, update, delete on public.questions to authenticated;
grant select, insert, update, delete on public.options to authenticated;

-- ------------------------------------------------------------ exam_templates
create table public.exam_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  duration_minutes int not null check (duration_minutes > 0),
  total_questions int not null check (total_questions > 0),
  negative_mark numeric(4, 2) not null default 0.25 check (negative_mark >= 0),
  -- { "<subject_id>": count, ... }; must sum to total_questions (checked in catalog code)
  subject_mix jsonb not null check (jsonb_typeof(subject_mix) = 'object'),
  required_plan text not null default 'free' check (required_plan in ('free', 'paid')),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.exam_templates enable row level security;

create policy exam_templates_select_published on public.exam_templates
  for select to authenticated using (is_published);
create policy exam_templates_admin_all on public.exam_templates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.exam_templates to authenticated;

-- ----------------------------------------------------------------- attempts
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  template_id uuid not null references public.exam_templates (id) on delete restrict,
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  submitted_at timestamptz,
  status text not null default 'running'
    check (status in ('running', 'submitted', 'auto_submitted')),
  score numeric,
  correct_count int,
  wrong_count int,
  skipped_count int,
  created_at timestamptz not null default now(),
  check (ends_at > started_at)
);
create index attempts_user_id_idx on public.attempts (user_id);
create index attempts_template_id_idx on public.attempts (template_id);
create index attempts_user_id_status_idx on public.attempts (user_id, status);

alter table public.attempts enable row level security;

create policy attempts_select_own on public.attempts
  for select to authenticated using (user_id = (select auth.uid()));
create policy attempts_select_admin on public.attempts
  for select to authenticated using (public.is_admin());

-- Read only. Inserts, status changes and marking go through the service role.
grant select on public.attempts to authenticated;

-- --------------------------------------------------------- attempt_questions
create table public.attempt_questions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete restrict,
  position int not null check (position > 0),
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id),
  unique (attempt_id, position)
);
create index attempt_questions_question_id_idx on public.attempt_questions (question_id);

alter table public.attempt_questions enable row level security;

create policy attempt_questions_select_own on public.attempt_questions
  for select to authenticated
  using (exists (
    select 1 from public.attempts a
    where a.id = attempt_id and a.user_id = (select auth.uid())
  ));
create policy attempt_questions_select_admin on public.attempt_questions
  for select to authenticated using (public.is_admin());

grant select on public.attempt_questions to authenticated;

-- ------------------------------------------------------------------ answers
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null,
  question_id uuid not null,
  chosen_option_id uuid,
  is_correct boolean, -- set only at marking, by the service role
  answered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id),
  -- the question must belong to the attempt
  foreign key (attempt_id, question_id)
    references public.attempt_questions (attempt_id, question_id) on delete cascade,
  -- the chosen option must belong to that question (skipped when null)
  foreign key (chosen_option_id, question_id)
    references public.options (id, question_id) on delete restrict
);
create index answers_attempt_id_idx on public.answers (attempt_id);
create index answers_question_id_idx on public.answers (question_id);
create index answers_chosen_option_id_idx on public.answers (chosen_option_id);

-- answered_at is always server time, never client input.
create function public.answers_set_answered_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.answered_at := now();
  return new;
end;
$$;
create trigger answers_set_answered_at
  before insert or update on public.answers
  for each row execute function public.answers_set_answered_at();

alter table public.answers enable row level security;

create policy answers_select_own on public.answers
  for select to authenticated
  using (exists (
    select 1 from public.attempts a
    where a.id = attempt_id and a.user_id = (select auth.uid())
  ));
create policy answers_select_admin on public.answers
  for select to authenticated using (public.is_admin());

-- Writes: own attempt, still running, before ends_at. Question membership
-- is guaranteed by the composite foreign key above.
create policy answers_insert_own_running on public.answers
  for insert to authenticated
  with check (exists (
    select 1 from public.attempts a
    where a.id = attempt_id
      and a.user_id = (select auth.uid())
      and a.status = 'running'
      and now() <= a.ends_at
  ));
create policy answers_update_own_running on public.answers
  for update to authenticated
  using (exists (
    select 1 from public.attempts a
    where a.id = attempt_id
      and a.user_id = (select auth.uid())
      and a.status = 'running'
      and now() <= a.ends_at
  ))
  with check (exists (
    select 1 from public.attempts a
    where a.id = attempt_id
      and a.user_id = (select auth.uid())
      and a.status = 'running'
      and now() <= a.ends_at
  ));

-- Column grants: `is_correct` is never readable or writable by clients.
-- Review data after submit comes from a server query (service role).
grant select (id, attempt_id, question_id, chosen_option_id, answered_at, created_at)
  on public.answers to authenticated;
grant insert (attempt_id, question_id, chosen_option_id) on public.answers to authenticated;
grant update (chosen_option_id) on public.answers to authenticated;

-- service_role bypasses RLS but still needs table privileges on tables
-- created after the default-privilege revoke above.
grant all on all tables in schema public to service_role;
