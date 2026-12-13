/** subject id -> ids of its active questions */
export type QuestionPools = Record<string, readonly string[]>;
/** subject id -> how many questions the exam takes from it */
export type SubjectMix = Record<string, number>;

export class NotEnoughQuestionsError extends Error {
  constructor(
    public readonly subjectId: string,
    public readonly needed: number,
    public readonly available: number,
  ) {
    super(`Not enough questions: need ${needed}, have ${available}.`);
    this.name = "NotEnoughQuestionsError";
  }
}

/** Fisher-Yates on a copy. `random` returns a number in [0, 1). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Picks random questions per subject, following the mix exactly. Subjects keep
 * the order of the mix; questions are shuffled inside each subject. A question
 * appears once. A short subject throws; it is never padded from another one.
 */
export function selectQuestions(
  mix: SubjectMix,
  pools: QuestionPools,
  random: () => number = Math.random,
): string[] {
  const picked: string[] = [];
  const seen = new Set<string>();
  for (const [subjectId, count] of Object.entries(mix)) {
    if (count <= 0) continue;
    const pool = [...new Set(pools[subjectId] ?? [])].filter((id) => !seen.has(id));
    if (pool.length < count) throw new NotEnoughQuestionsError(subjectId, count, pool.length);
    for (const id of shuffle(pool, random).slice(0, count)) {
      seen.add(id);
      picked.push(id);
    }
  }
  return picked;
}
