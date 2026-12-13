import "server-only";
import { applyMarks, loadAttemptForReview, type ReviewData } from "@/modules/exam";
import { accuracyBy, type Accuracy } from "../domain/accuracy";
import { markAttempt } from "../domain/marking";

export type Result = {
  attempt: ReviewData["attempt"] & { score: number; correct: number; wrong: number; skipped: number };
  total: number;
  /** full marks: one point per question */
  maxScore: number;
  bySubject: Accuracy[];
  byTopic: Accuracy[];
  questions: ReviewData["questions"];
};

/**
 * Marks the attempt if it is not marked yet (once; later calls only read),
 * then returns the result. Null if the attempt is not the user's or still runs.
 */
export async function ensureMarked(attemptId: string): Promise<ReviewData | null> {
  const review = await loadAttemptForReview(attemptId);
  if (!review || review.attempt.score !== null) return review;

  const chosen = Object.fromEntries(review.questions.map((q) => [q.questionId, q.chosenOptionId]));
  const result = markAttempt(
    review.questions.map((q) => ({ questionId: q.questionId, correctOptionId: q.options.find((o) => o.isCorrect)?.id ?? "" })),
    chosen,
    review.attempt.negativeMark,
  );
  await applyMarks(attemptId, result);
  // Build the marked view from what was just stored. Reading it back would
  // return the same cached response inside one render.
  return {
    attempt: { ...review.attempt, score: result.score, correct: result.correct, wrong: result.wrong, skipped: result.skipped },
    questions: review.questions.map((q) => ({ ...q, isCorrect: result.marks[q.questionId] ?? null })),
  };
}

export async function getResult(attemptId: string): Promise<Result | null> {
  const review = await ensureMarked(attemptId);
  if (!review) return null;
  const { attempt, questions } = review;
  if (attempt.score === null || attempt.correct === null || attempt.wrong === null || attempt.skipped === null) {
    throw new Error("Result is not ready.");
  }
  return {
    attempt: { ...attempt, score: attempt.score, correct: attempt.correct, wrong: attempt.wrong, skipped: attempt.skipped },
    total: questions.length,
    maxScore: questions.length,
    bySubject: accuracyBy(questions.map((q) => ({ groupId: q.subjectId, groupName: q.subjectName, isCorrect: q.isCorrect }))),
    byTopic: accuracyBy(
      questions.map((q) => ({ groupId: q.topicId, groupName: `${q.subjectName} › ${q.topicName}`, isCorrect: q.isCorrect })),
    ),
    questions,
  };
}
