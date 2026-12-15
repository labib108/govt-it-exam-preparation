-- Audit columns for admin-managed tables: updated_at and created_by.
-- No new tables, so no new RLS policies: existing policies already restrict writes to admins.

create or replace function public.set_audit_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    -- Always the logged-in user; never trusted from the client. Null for service-role/seed writes.
    new.created_by := auth.uid();
    new.updated_at := now();
  else
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

alter table public.subjects
  add column updated_at timestamptz not null default now(),
  add column created_by uuid references public.profiles (id) on delete set null;
alter table public.topics
  add column updated_at timestamptz not null default now(),
  add column created_by uuid references public.profiles (id) on delete set null;
alter table public.questions
  add column updated_at timestamptz not null default now(),
  add column created_by uuid references public.profiles (id) on delete set null;
alter table public.exam_templates
  add column updated_at timestamptz not null default now(),
  add column created_by uuid references public.profiles (id) on delete set null;
alter table public.notices
  add column updated_at timestamptz not null default now(),
  add column created_by uuid references public.profiles (id) on delete set null;

create index subjects_created_by_idx on public.subjects (created_by);
create index topics_created_by_idx on public.topics (created_by);
create index questions_created_by_idx on public.questions (created_by);
create index exam_templates_created_by_idx on public.exam_templates (created_by);
create index notices_created_by_idx on public.notices (created_by);

create trigger subjects_audit before insert or update on public.subjects
  for each row execute function public.set_audit_columns();
create trigger topics_audit before insert or update on public.topics
  for each row execute function public.set_audit_columns();
create trigger questions_audit before insert or update on public.questions
  for each row execute function public.set_audit_columns();
create trigger exam_templates_audit before insert or update on public.exam_templates
  for each row execute function public.set_audit_columns();
create trigger notices_audit before insert or update on public.notices
  for each row execute function public.set_audit_columns();
