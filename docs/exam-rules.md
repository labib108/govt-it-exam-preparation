# Exam rules

## Format
100 MCQs, 4 options each, one correct. Duration 60 minutes. Defined by an `exam_templates` row.

## Question selection (subject mix)
- Template `subject_mix` maps subject -> question count; counts sum to `question_count` (100).
- Server picks random active questions per subject from the pool. If a pool is short, fail start with a clear admin-facing error; do not silently pad from other subjects.
- Avoid repeating questions the student saw in their last attempts when the pool allows it.
- Selection is frozen into `attempt_questions` with a `position`. Order is fixed for the attempt. Option order may be shuffled per attempt, stored server-side.

## Timer
- Server sets `started_at = now()` and `ends_at = started_at + duration`.
- Client countdown is display only. It is derived from server `ends_at` and a server-time offset fetched at load.
- Reloading the page resumes the same attempt with remaining time from the server.
- At `ends_at` the attempt auto-submits (client triggers; server also expires it lazily on next read or by scheduled sweep).

## Autosave
- Each selection saves via a server action (debounced, with retry on failure).
- Server rejects saves for non-owned attempts, non-`in_progress` attempts, and after `ends_at`.
- Student may change or clear an answer until `ends_at`. Last write wins.
- UI shows saved/saving/offline state. Pending saves flush before submit.

## Marking and negative marking
- Marking is server-only, run once at submit or expiry.
- Correct: +1. Wrong: -0.25 (template `negative_mark`). Unanswered: 0.
- Score = correct - wrong x negative_mark. Floor display at 0 is not applied; negative totals are allowed.
- Marking is idempotent: re-running does not change a finished attempt.

## Result contents
- Score, correct / wrong / unanswered counts, percentage, time taken.
- Per-subject and per-topic breakdown.
- Per-question review: student's answer, correct answer, explanation. Shown only after status is `submitted` or `expired`.
- History list of past attempts on the dashboard.
