-- The student exam view must run as its owner so students can read the
-- questions and options of their own attempt without direct table access
-- (the view filters by auth.uid() and hides is_correct). Some Supabase
-- projects force security_invoker=on on views created in `public`, which
-- makes the view return 0 rows for students. Set it explicitly.
alter view public.attempt_question_options set (security_invoker = false);
