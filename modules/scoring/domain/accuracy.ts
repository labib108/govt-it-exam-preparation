/** One asked question: where it sits and how it went (null = skipped). */
export type Outcome = { groupId: string; groupName: string; isCorrect: boolean | null };

export type Accuracy = {
  id: string;
  name: string;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  /** correct / total as a whole percent; skipped counts against it */
  percent: number;
};

/** Groups outcomes (by subject or topic) and computes accuracy, lowest first. */
export function accuracyBy(outcomes: readonly Outcome[]): Accuracy[] {
  const groups = new Map<string, Accuracy>();
  for (const o of outcomes) {
    let g = groups.get(o.groupId);
    if (!g) {
      g = { id: o.groupId, name: o.groupName, total: 0, correct: 0, wrong: 0, skipped: 0, percent: 0 };
      groups.set(o.groupId, g);
    }
    g.total++;
    if (o.isCorrect === true) g.correct++;
    else if (o.isCorrect === false) g.wrong++;
    else g.skipped++;
  }
  const list = [...groups.values()];
  for (const g of list) g.percent = Math.round((g.correct / g.total) * 100);
  return list.sort((a, b) => a.percent - b.percent || b.total - a.total || a.name.localeCompare(b.name));
}

/** Lowest-accuracy topics with enough questions to mean something. */
export function weakTopics(outcomes: readonly Outcome[], opts: { minQuestions?: number; limit?: number } = {}): Accuracy[] {
  const { minQuestions = 3, limit = 5 } = opts;
  return accuracyBy(outcomes)
    .filter((t) => t.total >= minQuestions)
    .slice(0, limit);
}

export type AttemptScore = { score: number; total: number };

export function overview(attempts: readonly AttemptScore[]) {
  if (attempts.length === 0) return { count: 0, average: 0, best: 0 };
  const scores = attempts.map((a) => a.score);
  const average = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100;
  return { count: attempts.length, average, best: Math.max(...scores) };
}
