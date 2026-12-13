-- CSV import history, duplicate detection across the whole bank, and undo.
-- Adds table `imports` and `questions.import_id`. Admin only (RLS).

create table public.imports (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  created_by uuid references public.profiles (id) on delete set null,
  total_rows int not null default 0 check (total_rows >= 0),
  imported_count int not null default 0 check (imported_count >= 0),
  duplicate_count int not null default 0 check (duplicate_count >= 0),
  status text not null default 'active' check (status in ('active', 'undone')),
  undone_at timestamptz,
  created_at timestamptz not null default now()
);
create index imports_created_by_idx on public.imports (created_by);
create index imports_created_at_idx on public.imports (created_at desc);

alter table public.imports enable row level security;
create policy imports_admin_all on public.imports
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update on public.imports to authenticated;
-- no delete: history stays; undoing marks a row 'undone'.

alter table public.questions
  add column import_id uuid references public.imports (id) on delete restrict;
create index questions_import_id_idx on public.questions (import_id);

-- Normalised text used for duplicate checks: case-insensitive, whitespace collapsed.
create function public.question_key(t text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(regexp_replace(btrim(t), '\s+', ' ', 'g'));
$$;
create index questions_text_key_idx on public.questions (public.question_key(text));

-- Duplicate preview. p_rows: [{ text }] in file order. Returns one row per
-- duplicate, 1-based `row_index`. kind 'existing' = already in the bank (any
-- topic, any earlier import); 'in_file' = same text earlier in this file.
create function public.find_duplicates(p_rows jsonb)
returns table (
  row_index int,
  kind text,
  question_id uuid,
  question_text text,
  subject_name text,
  topic_name text,
  import_id uuid,
  import_file_name text,
  import_created_at timestamptz,
  first_index int
)
language sql
stable
security invoker
set search_path = ''
as $$
  with input as (
    select ord::int as idx, public.question_key(r ->> 'text') as k
    from jsonb_array_elements(p_rows) with ordinality as t(r, ord)
  ),
  first_in_file as (
    select k, min(idx) as first_idx from input group by k
  ),
  existing as (
    select distinct on (i.idx)
      i.idx, q.id, q.text, tp.name as topic_name, s.name as subject_name,
      q.import_id, im.file_name, im.created_at as import_created_at
    from input i
    join public.questions q on public.question_key(q.text) = i.k
    join public.topics tp on tp.id = q.topic_id
    join public.subjects s on s.id = tp.subject_id
    left join public.imports im on im.id = q.import_id
    order by i.idx, q.created_at
  )
  select
    i.idx,
    case when e.id is not null then 'existing' else 'in_file' end,
    e.id, e.text, e.subject_name, e.topic_name,
    e.import_id, e.file_name, e.import_created_at,
    f.first_idx
  from input i
  join first_in_file f on f.k = i.k
  left join existing e on e.idx = i.idx
  where e.id is not null or i.idx > f.first_idx
  order by i.idx;
$$;

-- Replaces the Step 2 version: records the import, stamps import_id on each
-- question and skips duplicates (against the whole bank and earlier rows of
-- the same file) inside one transaction.
drop function public.import_questions(jsonb);

create function public.import_questions(p_file_name text, p_total_rows int, p_rows jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_import uuid;
  r jsonb;
  v_id uuid;
  v_imported int := 0;
  v_dupes int := 0;
begin
  insert into public.imports (file_name, created_by, total_rows)
  values (left(p_file_name, 200), (select auth.uid()), p_total_rows)
  returning id into v_import;

  for r in select * from jsonb_array_elements(p_rows) loop
    if exists (
      select 1 from public.questions q
      where public.question_key(q.text) = public.question_key(r ->> 'text')
    ) then
      v_dupes := v_dupes + 1;
      continue;
    end if;

    v_id := public.save_question(
      null,
      (r ->> 'topic_id')::uuid,
      r ->> 'text',
      2::smallint,
      coalesce(r ->> 'explanation', ''),
      null,
      null,
      true,
      array(select jsonb_array_elements_text(r -> 'options')),
      r ->> 'correct'
    );
    update public.questions set import_id = v_import where id = v_id;
    v_imported := v_imported + 1;
  end loop;

  update public.imports
     set imported_count = v_imported, duplicate_count = v_dupes
   where id = v_import;

  return jsonb_build_object('import_id', v_import, 'imported', v_imported, 'duplicates', v_dupes);
end;
$$;

-- Undo a whole import. Refused when any of its questions is already used in
-- an exam attempt (those cannot be deleted). Keeps the history row.
create function public.undo_import(p_import_id uuid)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
  v_deleted int;
begin
  select status into v_status from public.imports where id = p_import_id for update;
  if not found then
    raise exception 'import not found' using errcode = 'P0002';
  end if;
  if v_status = 'undone' then
    raise exception 'import already undone' using errcode = 'P0001';
  end if;
  if exists (
    select 1
    from public.attempt_questions aq
    join public.questions q on q.id = aq.question_id
    where q.import_id = p_import_id
  ) then
    raise exception 'import in use' using errcode = 'P0001';
  end if;

  delete from public.questions where import_id = p_import_id;
  get diagnostics v_deleted = row_count;
  update public.imports set status = 'undone', undone_at = now() where id = p_import_id;
  return v_deleted;
end;
$$;

revoke all on function public.question_key(text) from public, anon;
revoke all on function public.find_duplicates(jsonb) from public, anon;
revoke all on function public.import_questions(text, int, jsonb) from public, anon;
revoke all on function public.undo_import(uuid) from public, anon;
grant execute on function public.question_key(text) to authenticated, service_role;
grant execute on function public.find_duplicates(jsonb) to authenticated, service_role;
grant execute on function public.import_questions(text, int, jsonb) to authenticated, service_role;
grant execute on function public.undo_import(uuid) to authenticated, service_role;
