-- topic_wise and subject_random templates no longer bind a topic or subject:
-- the student picks it when starting the exam. Their config is now empty.
--   topic_wise      {}
--   subject_random  {}
--   subject_custom  { "subject_id": uuid, "topic_counts": { "<topic_id>": n } }
alter table public.exam_templates drop constraint exam_templates_config_shape;
alter table public.exam_templates add constraint exam_templates_config_shape check (
  case kind
    when 'subject_custom' then config ? 'subject_id'
      and coalesce(jsonb_typeof(config -> 'topic_counts') = 'object', false)
    else true
  end
);
