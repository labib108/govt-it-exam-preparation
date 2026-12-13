-- Large CSV files exceed the API statement timeout when imported in one call
-- (about 6 ms per question). Let the server send the file in batches that share
-- one import record: pass the import id from the first batch to the next ones.
-- The server undoes the whole import if any batch fails, so it stays all-or-nothing.

drop function public.import_questions(text, int, jsonb);

create function public.import_questions(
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
     set imported_count = imported_count + v_imported,
         duplicate_count = duplicate_count + v_dupes
   where id = v_import;

  return jsonb_build_object('import_id', v_import, 'imported', v_imported, 'duplicates', v_dupes);
end;
$$;

revoke all on function public.import_questions(text, int, jsonb, uuid) from public, anon;
grant execute on function public.import_questions(text, int, jsonb, uuid) to authenticated, service_role;
