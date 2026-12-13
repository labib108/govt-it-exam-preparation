import "server-only";
import { listFinishedAttempts, listTopicOutcomes, type FinishedAttempt } from "@/modules/exam";
import { overview, weakTopics, type Accuracy } from "../domain/accuracy";
import { ensureMarked } from "./result";

export type Dashboard = {
  overview: { count: number; average: number; best: number };
  attempts: FinishedAttempt[];
  weakTopics: Accuracy[];
};

const MARK_AT_MOST = 20;

/**
 * Student dashboard data. Finished attempts that are not marked yet (for
 * example auto-submitted ones) are marked here first, so the numbers are
 * complete.
 */
export async function getDashboard(): Promise<Dashboard> {
  let attempts = await listFinishedAttempts();
  const unmarked = attempts.filter((a) => a.score === null).slice(0, MARK_AT_MOST);
  if (unmarked.length > 0) {
    for (const a of unmarked) await ensureMarked(a.id);
    attempts = await listFinishedAttempts();
  }
  const outcomes = await listTopicOutcomes();
  return {
    overview: overview(attempts.filter((a) => a.score !== null).map((a) => ({ score: a.score!, total: a.totalQuestions }))),
    attempts,
    weakTopics: weakTopics(
      outcomes.map((o) => ({ groupId: o.topicId, groupName: `${o.subjectName} › ${o.topicName}`, isCorrect: o.isCorrect })),
    ),
  };
}
