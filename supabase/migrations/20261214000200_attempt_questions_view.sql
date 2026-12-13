-- Student-safe read model: the questions and options of the caller's own
-- attempts, without options.is_correct or the explanation. The view runs as
-- its owner (bypassing RLS on questions/options) and filters by auth.uid().
-- Review data (answers, explanations) after submit comes from a server query.
create view public.attempt_question_options
with (security_invoker = false)
as
select
  aq.attempt_id,
  aq.position,
  q.id as question_id,
  q.text as question_text,
  o.id as option_id,
  o.label as option_label,
  o.text as option_text
from public.attempt_questions aq
join public.attempts a on a.id = aq.attempt_id
join public.questions q on q.id = aq.question_id
join public.options o on o.question_id = q.id
where a.user_id = (select auth.uid());

revoke all on public.attempt_question_options from public, anon, authenticated;
grant select on public.attempt_question_options to authenticated, service_role;
