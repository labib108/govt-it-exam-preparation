import "server-only";
import { getQuestionDetails } from "@/modules/catalog";
import { requireAdmin, requireUser } from "@/modules/identity";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { createServerSupabase } from "@/shared/supabase/server";
import { expireOverdueAttempts } from "./expire";

export type ReviewQuestion = {
  position: number;
  questionId: string;
  text: string;
  explanation: string;
  topicId: string;
  topicName: string;
  subjectId: string;
  subjectName: string;
  options: { id: string; label: string; text: string; isCorrect: boolean }[];
  chosenOptionId: string | null;
  /** null while unmarked or skipped */
  isCorrect: boolean | null;
};

export type ReviewData = {
  attempt: {
    id: string;
    templateName: string;
    status: "submitted" | "auto_submitted";
    startedAt: string;
    submittedAt: string | null;
    negativeMark: number;
    score: number | null;
    correct: number | null;
    wrong: number | null;
    skipped: number | null;
  };
  questions: ReviewQuestion[];
};

/**
 * Answers, correct options and explanations of one finished attempt of the
 * signed-in user. Null if the attempt is not theirs or is still running (an
 * overdue one is closed first). Service role, so this is the only way a
 * student sees `is_correct`, and only after the attempt has ended.
 */
export async function loadAttemptForReview(attemptId: string): Promise<ReviewData | null> {
  const identity = await requireUser();
  await expireOverdueAttempts(identity.id);

  const session = await createServerSupabase();
  const { data: attempt } = await session
    .from("attempts")
    .select(
      "id, status, started_at, submitted_at, score, correct_count, wrong_count, skipped_count, exam_templates(name, negative_mark)",
    )
    .eq("id", attemptId)
    .eq("user_id", identity.id)
    .maybeSingle();
  if (!attempt || attempt.status === "running") return null;

  const svc = createAdminSupabase();
  const [rows, answers] = await Promise.all([
    svc.from("attempt_questions").select("position, question_id").eq("attempt_id", attemptId).order("position"),
    svc.from("answers").select("question_id, chosen_option_id, is_correct").eq("attempt_id", attemptId),
  ]);
  if (rows.error || answers.error) throw new Error("Could not load the result.");
  // The attempt is the user's and finished (checked above), so its questions may be shown with answers.
  const details = await getQuestionDetails(rows.data.map((r) => r.question_id));

  const byQuestion = new Map(answers.data.map((a) => [a.question_id, a]));
  const template = attempt.exam_templates as unknown as { name: string; negative_mark: number } | null;
  return {
    attempt: {
      id: attempt.id,
      templateName: template?.name ?? "Exam",
      status: attempt.status as "submitted" | "auto_submitted",
      startedAt: attempt.started_at,
      submittedAt: attempt.submitted_at,
      negativeMark: Number(template?.negative_mark ?? 0),
      score: attempt.score === null ? null : Number(attempt.score),
      correct: attempt.correct_count,
      wrong: attempt.wrong_count,
      skipped: attempt.skipped_count,
    },
    questions: rows.data.map((r) => {
      const q = details.get(r.question_id);
      if (!q) throw new Error("Could not load the result.");
      const saved = byQuestion.get(r.question_id);
      return {
        position: r.position,
        questionId: r.question_id,
        text: q.text,
        explanation: q.explanation,
        topicId: q.topicId,
        topicName: q.topicName,
        subjectId: q.subjectId,
        subjectName: q.subjectName,
        options: q.options,
        chosenOptionId: saved?.chosen_option_id ?? null,
        isCorrect: saved?.is_correct ?? null,
      };
    }),
  };
}

export type Marks = {
  /** question id -> correct (true) or wrong (false); skipped questions are absent */
  marks: Record<string, boolean>;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
};

/**
 * Stores marking results for a finished attempt of the signed-in user. Safe to
 * call twice: the totals are written only while `score` is still null.
 */
export async function applyMarks(attemptId: string, result: Marks): Promise<void> {
  const identity = await requireUser();
  const session = await createServerSupabase();
  const { data: attempt } = await session
    .from("attempts")
    .select("id, status")
    .eq("id", attemptId)
    .eq("user_id", identity.id)
    .maybeSingle();
  if (!attempt || attempt.status === "running") throw new Error("Attempt is not finished.");

  const svc = createAdminSupabase();
  for (const value of [true, false]) {
    const ids = Object.entries(result.marks)
      .filter(([, v]) => v === value)
      .map(([id]) => id);
    if (ids.length === 0) continue;
    const { error } = await svc
      .from("answers")
      .update({ is_correct: value })
      .eq("attempt_id", attemptId)
      .in("question_id", ids);
    if (error) throw new Error("Could not store marks.");
  }
  const { error } = await svc
    .from("attempts")
    .update({
      score: result.score,
      correct_count: result.correct,
      wrong_count: result.wrong,
      skipped_count: result.skipped,
    })
    .eq("id", attemptId)
    .is("score", null);
  if (error) throw new Error("Could not store marks.");
}

export type FinishedAttempt = {
  id: string;
  templateName: string;
  status: "submitted" | "auto_submitted";
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  correct: number | null;
  wrong: number | null;
  skipped: number | null;
  totalQuestions: number;
};

/** The user's finished attempts, newest first. Overdue attempts are closed first. */
export async function listFinishedAttempts(): Promise<FinishedAttempt[]> {
  const identity = await requireUser();
  await expireOverdueAttempts(identity.id);
  return finishedAttemptsOf(identity.id);
}

/**
 * Admin only. Any user's finished attempts, newest first. Read-only: overdue
 * attempts are not closed here (they show as running until the student opens them).
 */
export async function listFinishedAttemptsOf(userId: string): Promise<FinishedAttempt[]> {
  await requireAdmin();
  return finishedAttemptsOf(userId);
}

/** Admin only. Number of attempts the user has not finished. */
export async function countRunningAttemptsOf(userId: string): Promise<number> {
  await requireAdmin();
  const session = await createServerSupabase();
  const { count, error } = await session
    .from("attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "running");
  if (error) throw new Error("Could not load attempts.");
  return count ?? 0;
}

async function finishedAttemptsOf(userId: string): Promise<FinishedAttempt[]> {
  const session = await createServerSupabase();
  const { data, error } = await session
    .from("attempts")
    .select(
      "id, status, started_at, submitted_at, score, correct_count, wrong_count, skipped_count, exam_templates(name, total_questions)",
    )
    .eq("user_id", userId)
    .neq("status", "running")
    .order("started_at", { ascending: false });
  if (error) throw new Error("Could not load attempts.");
  return data.map((a) => {
    const t = a.exam_templates as unknown as { name: string; total_questions: number } | null;
    return {
      id: a.id,
      templateName: t?.name ?? "Exam",
      status: a.status as "submitted" | "auto_submitted",
      startedAt: a.started_at,
      submittedAt: a.submitted_at,
      score: a.score === null ? null : Number(a.score),
      correct: a.correct_count,
      wrong: a.wrong_count,
      skipped: a.skipped_count,
      totalQuestions: t?.total_questions ?? 0,
    };
  });
}

export type TopicOutcomeRow = {
  topicId: string;
  topicName: string;
  subjectName: string;
  isCorrect: boolean | null;
};

/** Every question the user was asked in marked attempts, with how it went. */
export async function listTopicOutcomes(): Promise<TopicOutcomeRow[]> {
  const identity = await requireUser();
  return topicOutcomesOf(identity.id);
}

/** Admin only. Same as `listTopicOutcomes`, for any user. */
export async function listTopicOutcomesOf(userId: string): Promise<TopicOutcomeRow[]> {
  await requireAdmin();
  return topicOutcomesOf(userId);
}

async function topicOutcomesOf(userId: string): Promise<TopicOutcomeRow[]> {
  const session = await createServerSupabase();
  const { data: marked } = await session
    .from("attempts")
    .select("id")
    .eq("user_id", userId)
    .neq("status", "running")
    .not("score", "is", null);
  const ids = (marked ?? []).map((a) => a.id);
  if (ids.length === 0) return [];

  const svc = createAdminSupabase();
  const [questions, answers] = await Promise.all([
    svc.from("attempt_questions").select("attempt_id, question_id").in("attempt_id", ids).limit(20000),
    svc.from("answers").select("attempt_id, question_id, is_correct").in("attempt_id", ids).limit(20000),
  ]);
  if (questions.error || answers.error) throw new Error("Could not load topic results.");
  const details = await getQuestionDetails([...new Set(questions.data.map((r) => r.question_id))]);
  const outcome = new Map(answers.data.map((a) => [`${a.attempt_id}:${a.question_id}`, a.is_correct as boolean | null]));
  return questions.data.flatMap((r) => {
    const q = details.get(r.question_id);
    if (!q) return [];
    return [{ topicId: q.topicId, topicName: q.topicName, subjectName: q.subjectName, isCorrect: outcome.get(`${r.attempt_id}:${r.question_id}`) ?? null }];
  });
}
