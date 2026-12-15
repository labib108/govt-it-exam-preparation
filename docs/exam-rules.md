# Exam rules

## Format
A live attempt has 100 questions in 60 minutes, chosen by the template's kind (see Question selection). Each question has options A-D with one correct. Values come from the `exam_templates` row (`kind`, `config`, `total_questions`, `duration_minutes`, `negative_mark`, `required_plan`).

## Starting
- Server checks login, role and that the user's plan satisfies `required_plan`. Free users cannot start paid templates.
- If the user already has a running attempt for the template, resume it instead of creating another.

## Question selection (by template `kind`)
- `topic_wise`: `config` is `{}`. The student picks the topic at start; `total_questions` random active questions come from it.
- `subject_random`: split `total_questions` across the subject's topics in proportion to their active question counts (at least 1 per topic with questions, sum exact). The split is drawn fresh at every start. Then random questions per topic.
- `subject_custom`: `config.topic_counts` maps topic -> count (sums to `total_questions`). Random questions per topic.
- `legacy_mix`: `subject_mix` maps subject -> count (example: ICT 60 / English 20 / Math 20). Random questions per subject.
- No duplicates within an attempt.
- If a topic (or subject for `legacy_mix`) has too few questions, fail the start with a clear error. Never pad from elsewhere. Saving a template is also blocked when a chosen topic is short.
- Selection and order are frozen into `attempt_questions`. Resume after refresh returns the same set, order and saved answers.
- Questions go to the browser without `is_correct`.

## Timer
- Server sets `started_at = now()` and `ends_at = started_at + duration`.
- Client countdown is display only, derived from server `ends_at` and a server-time offset fetched at load.
- Server rejects any answer after `ends_at`.
- An expired running attempt is auto-submitted (status `auto_submitted`) when next opened or listed. Client also triggers submit at zero.

## Answers and autosave
- Each selection saves to the server immediately (debounced briefly, retry on failure). Last write wins until `ends_at`.
- Server rejects saves for: another user's attempt, non-running attempt, question not in the attempt, option not belonging to the question, or after `ends_at`.
- UI shows saved, saving, offline. Pending saves flush before submit.

## Exam screen
- Countdown timer, question palette, next / previous, flag, submit with confirmation.
- Palette states: unanswered = white with grey border, answered = primary light with blue border, flagged = amber, current = solid primary.
- Flags are browser state unless the user approves storing them (open question in HANDOFF).
- Timer turns warning, then danger when low, with text as well as color.

## Marking (server only)
- Correct: +1. Wrong: minus `negative_mark`. Skipped: 0.
- Totals: score, correct, wrong, skipped.
- Run once at submit or auto-submit; idempotent. Sets `answers.is_correct` and attempt totals.

## Result page
- Score, correct / wrong / skipped.
- Per-subject and per-topic accuracy.
- Every question with the student's answer, the correct answer, and the explanation. Visible only after the attempt is `submitted` or `auto_submitted`.
- Student dashboard: attempt history and weak topics (lowest topic accuracy).
