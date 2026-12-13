-- A user has at most one running attempt per exam template. Two parallel
-- starts cannot both succeed; the loser resumes the winner's attempt.
create unique index attempts_one_running_per_template
  on public.attempts (user_id, template_id)
  where status = 'running';
