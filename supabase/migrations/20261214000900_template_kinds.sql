-- Exam template kinds: topic_wise, subject_random, subject_custom.
-- Existing rows keep working as 'legacy_mix' (the old subject_mix map).
-- RLS is unchanged: the new columns sit on exam_templates, so the existing
-- policies (students read published rows, only admins write) cover them.

alter table public.exam_templates
  add column kind text not null default 'legacy_mix'
    check (kind in ('legacy_mix', 'topic_wise', 'subject_random', 'subject_custom')),
  add column config jsonb not null default '{}'
    check (jsonb_typeof(config) = 'object');

-- New kinds carry no subject mix.
alter table public.exam_templates alter column subject_mix set default '{}';

-- config shape per kind (ids and sums are checked in catalog code):
--   topic_wise      { "topic_id": uuid }
--   subject_random  { "subject_id": uuid }
--   subject_custom  { "subject_id": uuid, "topic_counts": { "<topic_id>": n } }
alter table public.exam_templates add constraint exam_templates_config_shape check (
  case kind
    when 'topic_wise' then config ? 'topic_id'
    when 'subject_random' then config ? 'subject_id'
    when 'subject_custom' then config ? 'subject_id'
      and coalesce(jsonb_typeof(config -> 'topic_counts') = 'object', false)
    else true
  end
);
