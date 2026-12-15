/** group id (subject or topic) -> ids of its active questions */
export type QuestionPools = Record<string, readonly string[]>;
/** group id (subject or topic) -> how many questions the exam takes from it */
export type SubjectMix = Record<string, number>;

export class NotEnoughQuestionsError extends Error {
  constructor(
    public readonly groupId: string,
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

/**
 * Splits `total` across topics, proportional to topic size, with at least 1
 * for every non-empty topic. Each extra question is drawn from the remaining
 * capacity, so bigger topics get more on average and every attempt differs.
 * If there are more topics than `total`, random topics get 1 each. Throws
 * when the topics hold fewer than `total` questions together.
 */
export function splitProportional(
  sizes: Record<string, number>,
  total: number,
  random: () => number = Math.random,
): Record<string, number> {
  const topics = Object.entries(sizes).filter(([, size]) => size > 0);
  const capacity = topics.reduce((sum, [, size]) => sum + size, 0);
  if (capacity < total) throw new NotEnoughQuestionsError("subject", total, capacity);

  const counts: Record<string, number> = {};
  if (total <= topics.length) {
    for (const [id] of shuffle(topics, random).slice(0, total)) counts[id] = 1;
    return counts;
  }
  const room = new Map<string, number>();
  for (const [id, size] of topics) {
    counts[id] = 1;
    room.set(id, size - 1);
  }
  let free = capacity - topics.length;
  for (let left = total - topics.length; left > 0; left--) {
    let r = random() * free;
    let chosen = topics[topics.length - 1][0];
    for (const [id, space] of room) {
      if (space <= 0) continue;
      chosen = id;
      if (r < space) break;
      r -= space;
    }
    counts[chosen]++;
    room.set(chosen, (room.get(chosen) ?? 0) - 1);
    free--;
  }
  return counts;
}

/** The parts of an exam template that decide how questions are drawn. */
export type TemplateShape = {
  kind: string;
  total_questions: number;
  subject_mix: Record<string, number>;
  config: Record<string, unknown>;
};

/** Which pools to load: by subject, by listed topics, or all topics of one subject. */
export type PoolSource =
  | { by: "subject"; ids: string[] }
  | { by: "topic"; ids: string[] }
  | { by: "subject-topics"; subjectId: string };

const asString = (value: unknown): string => {
  if (typeof value !== "string" || !value) throw new Error("Exam template config is invalid.");
  return value;
};

const topicCounts = (config: Record<string, unknown>): Record<string, number> => {
  const raw = config.topic_counts;
  if (typeof raw !== "object" || raw === null) throw new Error("Exam template config is invalid.");
  return raw as Record<string, number>;
};

/** What the student picked at start: a topic for topic wise, a subject for subject wise random. */
export type StartChoice = { topicId?: string; subjectId?: string };

export function poolSource(t: TemplateShape, choice: StartChoice = {}): PoolSource {
  switch (t.kind) {
    case "topic_wise":
      return { by: "topic", ids: [asString(choice.topicId)] };
    case "subject_random":
      return { by: "subject-topics", subjectId: asString(choice.subjectId) };
    case "subject_custom":
      return { by: "topic", ids: Object.keys(topicCounts(t.config)) };
    default:
      return { by: "subject", ids: Object.keys(t.subject_mix) };
  }
}

/**
 * Draws the questions for one attempt. `pools` come from `poolSource`: keyed by
 * subject for the legacy mix, keyed by topic for the other kinds. A short pool
 * throws; nothing is padded from elsewhere.
 */
export function selectForTemplate(
  t: TemplateShape,
  pools: QuestionPools,
  choice: StartChoice = {},
  random: () => number = Math.random,
): string[] {
  switch (t.kind) {
    case "topic_wise":
      return selectQuestions({ [asString(choice.topicId)]: t.total_questions }, pools, random);
    case "subject_custom":
      return selectQuestions(topicCounts(t.config), pools, random);
    case "subject_random": {
      const sizes = Object.fromEntries(Object.entries(pools).map(([id, ids]) => [id, new Set(ids).size]));
      return selectQuestions(splitProportional(sizes, t.total_questions, random), pools, random);
    }
    default:
      return selectQuestions(t.subject_mix, pools, random);
  }
}
