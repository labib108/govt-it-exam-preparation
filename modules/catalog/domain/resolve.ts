import type { CsvQuestionRow, CsvRowError } from "./csv";

export type TopicRef = { topicId: string; topic: string; subject: string };

export type ImportRow = {
  topic_id: string;
  text: string;
  explanation: string;
  options: string[];
  correct: string;
};

const key = (subject: string, topic: string) => `${subject.trim().toLowerCase()}|${topic.trim().toLowerCase()}`;

/** Matches CSV subject/topic names (case-insensitive) to existing topics. Never creates them. */
export function resolveRows(rows: CsvQuestionRow[], catalog: TopicRef[]) {
  const byName = new Map(catalog.map((t) => [key(t.subject, t.topic), t.topicId]));
  const resolved: ImportRow[] = [];
  const errors: CsvRowError[] = [];
  for (const row of rows) {
    const topicId = byName.get(key(row.subject, row.topic));
    if (!topicId) {
      errors.push({ line: row.line, message: `unknown subject/topic "${row.subject}" / "${row.topic}" (create it first)` });
      continue;
    }
    resolved.push({
      topic_id: topicId,
      text: row.text,
      explanation: row.explanation,
      options: row.options,
      correct: row.correct,
    });
  }
  return { resolved, errors };
}
