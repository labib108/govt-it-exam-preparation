-- CSV import now carries difficulty (1-3) and exam tag per row.
-- Missing values fall back to the old behaviour: difficulty 2, no tag.

create or replace function public.import_questions(
  p_file_name text,
  p_total_rows int,
  p_rows jsonb,
  p_import_id uuid default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_import uuid := p_import_id;
  v_status text;
  r jsonb;
  v_id uuid;
  v_imported int := 0;
  v_dupes int := 0;
  v_known text[];
  v_key text;
begin
  if v_import is null then
    insert into public.imports (file_name, created_by, total_rows)
    values (left(p_file_name, 200), (select auth.uid()), p_total_rows)
    returning id into v_import;
  else
    select status into v_status from public.imports where id = v_import for update;
    if not found then
      raise exception 'import not found' using errcode = 'P0002';
    end if;
    if v_status <> 'active' then
      raise exception 'import is not active' using errcode = 'P0001';
    end if;
  end if;

  select coalesce(array_agg(public.question_key(q.text)), '{}')
    into v_known
    from public.questions q
   where public.question_key(q.text) = any (
     array(select public.question_key(x ->> 'text') from jsonb_array_elements(p_rows) x)
   );

  for r in select * from jsonb_array_elements(p_rows) loop
    v_key := public.question_key(r ->> 'text');
    if v_key = any (v_known) then
      v_dupes := v_dupes + 1;
      continue;
    end if;
    v_known := v_known || v_key;

    v_id := public.save_question(
      null,
      (r ->> 'topic_id')::uuid,
      r ->> 'text',
      coalesce((r ->> 'difficulty')::smallint, 2::smallint),
      coalesce(r ->> 'explanation', ''),
      null,
      nullif(left(r ->> 'exam_tag', 100), ''),
      true,
      array(select jsonb_array_elements_text(r -> 'options')),
      r ->> 'correct'
    );
    update public.questions set import_id = v_import where id = v_id;
    v_imported := v_imported + 1;
  end loop;

  update public.imports
     set imported_count = imported_count + v_imported,
         duplicate_count = duplicate_count + v_dupes
   where id = v_import;

  return jsonb_build_object('import_id', v_import, 'imported', v_imported, 'duplicates', v_dupes);
end;
$$;

revoke all on function public.import_questions(text, int, jsonb, uuid) from public, anon;
grant execute on function public.import_questions(text, int, jsonb, uuid) to authenticated, service_role;
