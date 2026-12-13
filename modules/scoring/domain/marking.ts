export type MarkQuestion = { questionId: string; correctOptionId: string };

export type MarkResult = {
  /** question id -> true (correct) / false (wrong); skipped questions are absent */
  marks: Record<string, boolean>;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Correct +1, wrong minus `negativeMark`, skipped 0. A null or missing choice
 * is skipped. Pure and deterministic, so marking the same attempt twice gives
 * the same totals.
 */
export function markAttempt(
  questions: readonly MarkQuestion[],
  chosen: Readonly<Record<string, string | null | undefined>>,
  negativeMark: number,
): MarkResult {
  const marks: Record<string, boolean> = {};
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  for (const q of questions) {
    const pick = chosen[q.questionId];
    if (!pick) {
      skipped++;
    } else if (pick === q.correctOptionId) {
      marks[q.questionId] = true;
      correct++;
    } else {
      marks[q.questionId] = false;
      wrong++;
    }
  }
  return { marks, correct, wrong, skipped, score: round2(correct - wrong * negativeMark) };
}
