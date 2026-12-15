import type { CsvQuestionRow, CsvRowError } from "./csv";

export type TopicRef = { topicId: string; topic: string; subject: string };
export type SubjectRef = { subjectId: string; subject: string };

/** What the import RPC receives. */
export type ImportRow = {
  topic_id: string;
  text: string;
  explanation: string;
  options: string[];
  correct: string;
  difficulty: number;
  exam_tag: string | null;
};

/** A row matched to a topic, or waiting for a topic the import will create. */
export type ResolvedRow = Omit<ImportRow, "topic_id"> & { topic_id: string | null; subject: string; topic: string };

/** A topic (and maybe its subject) that is not in the catalog yet. */
export type NewTopic = { subject: string; topic: string; newSubject: boolean };

const norm = (s: string) => s.trim().toLowerCase();
export const topicKey = (subject: string, topic: string) => `${norm(subject)}|${norm(topic)}`;
export const subjectKey = norm;

/**
 * Matches CSV subject/topic names (case-insensitive) to existing ones. A match
 * links the question to that topic. A name with no match is listed in `creates`
 * (first spelling in the file wins); nothing is written here.
 */
export function resolveRows(rows: CsvQuestionRow[], catalog: TopicRef[], subjects: SubjectRef[] = []) {
  const topicIds = new Map(catalog.map((t) => [topicKey(t.subject, t.topic), t.topicId]));
  const knownSubjects = new Set([...subjects.map((s) => norm(s.subject)), ...catalog.map((t) => norm(t.subject))]);
  const creates = new Map<string, NewTopic>();
  const newSubjects = new Set<string>();
  const resolved: ResolvedRow[] = [];
  const errors: CsvRowError[] = [];

  for (const row of rows) {
    const key = topicKey(row.subject, row.topic);
    const topicId = topicIds.get(key) ?? null;
    if (!topicId && !creates.has(key)) {
      const isNewSubject = !knownSubjects.has(norm(row.subject));
      if (isNewSubject) newSubjects.add(norm(row.subject));
      creates.set(key, { subject: row.subject, topic: row.topic, newSubject: false });
    }
    resolved.push({
      topic_id: topicId,
      subject: row.subject,
      topic: row.topic,
      text: row.text,
      explanation: row.explanation,
      options: row.options,
      correct: row.correct,
      difficulty: row.difficulty,
      exam_tag: row.tag,
    });
  }

  // Only the first new topic of a new subject carries the "new subject" flag.
  const seen = new Set<string>();
  const newTopics = [...creates.values()].map((c) => {
    const k = norm(c.subject);
    const first = newSubjects.has(k) && !seen.has(k);
    seen.add(k);
    return { ...c, newSubject: first };
  });
  return { resolved, errors, newTopics };
}
