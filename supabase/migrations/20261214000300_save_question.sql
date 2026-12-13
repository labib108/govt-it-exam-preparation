-- Atomic save of a question with its four options. security invoker: RLS on
-- questions/options still applies, so only admins can use it. No table changes.
create function public.save_question(
  p_id uuid,
  p_topic_id uuid,
  p_text text,
  p_difficulty smallint,
  p_explanation text,
  p_source text,
  p_exam_tag text,
  p_is_active boolean,
  p_options text[],
  p_correct text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid := p_id;
  v_labels text[] := array['A', 'B', 'C', 'D'];
  i int;
begin
  if p_options is null or coalesce(array_length(p_options, 1), 0) <> 4 then
    raise exception 'exactly four options are required' using errcode = '22023';
  end if;
  if p_correct is null or not (p_correct = any (v_labels)) then
    raise exception 'correct must be A, B, C or D' using errcode = '22023';
  end if;

  if v_id is null then
    insert into public.questions (topic_id, text, difficulty, explanation, source, exam_tag, is_active)
    values (p_topic_id, p_text, p_difficulty, p_explanation, p_source, p_exam_tag, p_is_active)
    returning id into v_id;
  else
    update public.questions
       set topic_id = p_topic_id, text = p_text, difficulty = p_difficulty,
           explanation = p_explanation, source = p_source, exam_tag = p_exam_tag,
           is_active = p_is_active
     where id = v_id;
    if not found then
      raise exception 'question not found' using errcode = 'P0002';
    end if;
    -- clear the old correct flag first so the one-correct index never trips
    update public.options set is_correct = false where question_id = v_id;
  end if;

  for i in 1 .. 4 loop
    insert into public.options (question_id, label, text, is_correct)
    values (v_id, v_labels[i], p_options[i], v_labels[i] = p_correct)
    on conflict (question_id, label)
    do update set text = excluded.text, is_correct = excluded.is_correct;
  end loop;

  return v_id;
end;
$$;

-- Bulk import: one transaction, every row saved or none.
-- p_rows: [{ topic_id, text, explanation, options: [a,b,c,d], correct }]
create function public.import_questions(p_rows jsonb)
returns int
language plpgsql
security invoker
set search_path = ''
as $$
declare
  r jsonb;
  n int := 0;
begin
  for r in select * from jsonb_array_elements(p_rows) loop
    perform public.save_question(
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
    n := n + 1;
  end loop;
  return n;
end;
$$;

revoke all on function public.save_question(uuid, uuid, text, smallint, text, text, text, boolean, text[], text) from public, anon;
revoke all on function public.import_questions(jsonb) from public, anon;
grant execute on function public.save_question(uuid, uuid, text, smallint, text, text, text, boolean, text[], text) to authenticated, service_role;
grant execute on function public.import_questions(jsonb) to authenticated, service_role;
