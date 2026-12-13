import "server-only";
import { requireUser } from "@/modules/identity";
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

type Row = {
  position: number;
  question_id: string;
  questions: {
    text: string;
    explanation: string;
    topic_id: string;
    topics: { name: string; subject_id: string; subjects: { name: string } };
    options: { id: string; label: string; text: string; is_correct: boolean }[];
  };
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
    svc
      .from("attempt_questions")
      .select(
        "position, question_id, questions(text, explanation, topic_id, topics(name, subject_id, subjects(name)), options(id, label, text, is_correct))",
      )
      .eq("attempt_id", attemptId)
      .order("position"),
    svc.from("answers").select("question_id, chosen_option_id, is_correct").eq("attempt_id", attemptId),
  ]);
  if (rows.error || answers.error) throw new Error("Could not load the result.");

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
    questions: (rows.data as unknown as Row[]).map((r) => {
      const saved = byQuestion.get(r.question_id);
      return {
        position: r.position,
        questionId: r.question_id,
        text: r.questions.text,
        explanation: r.questions.explanation,
        topicId: r.questions.topic_id,
        topicName: r.questions.topics.name,
        subjectId: r.questions.topics.subject_id,
        subjectName: r.questions.topics.subjects.name,
        options: [...r.questions.options]
          .sort((a, b) => a.label.localeCompare(b.label))
          .map((o) => ({ id: o.id, label: o.label, text: o.text, isCorrect: o.is_correct })),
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
  const session = await createServerSupabase();
  const { data, error } = await session
    .from("attempts")
    .select(
      "id, status, started_at, submitted_at, score, correct_count, wrong_count, skipped_count, exam_templates(name, total_questions)",
    )
    .eq("user_id", identity.id)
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
  const session = await createServerSupabase();
  const { data: marked } = await session
    .from("attempts")
    .select("id")
    .eq("user_id", identity.id)
    .neq("status", "running")
    .not("score", "is", null);
  const ids = (marked ?? []).map((a) => a.id);
  if (ids.length === 0) return [];

  const svc = createAdminSupabase();
  const [questions, answers] = await Promise.all([
    svc
      .from("attempt_questions")
      .select("attempt_id, question_id, questions(topic_id, topics(name, subjects(name)))")
      .in("attempt_id", ids)
      .limit(20000),
    svc.from("answers").select("attempt_id, question_id, is_correct").in("attempt_id", ids).limit(20000),
  ]);
  if (questions.error || answers.error) throw new Error("Could not load topic results.");
  const outcome = new Map(answers.data.map((a) => [`${a.attempt_id}:${a.question_id}`, a.is_correct as boolean | null]));
  return (
    questions.data as unknown as {
      attempt_id: string;
      question_id: string;
      questions: { topic_id: string; topics: { name: string; subjects: { name: string } } };
    }[]
  ).map((r) => ({
    topicId: r.questions.topic_id,
    topicName: r.questions.topics.name,
    subjectName: r.questions.topics.subjects.name,
    isCorrect: outcome.get(`${r.attempt_id}:${r.question_id}`) ?? null,
  }));
}
