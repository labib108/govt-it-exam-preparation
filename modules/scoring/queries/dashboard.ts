import "server-only";
import {
  countRunningAttemptsOf,
  listFinishedAttempts,
  listFinishedAttemptsOf,
  listTopicOutcomes,
  listTopicOutcomesOf,
  type FinishedAttempt,
  type TopicOutcomeRow,
} from "@/modules/exam";
import { accuracyBy, overview, weakTopics, type Accuracy } from "../domain/accuracy";
import { requireAdmin } from "@/modules/identity";
import { ensureMarked } from "./result";

export type Dashboard = {
  overview: { count: number; average: number; best: number };
  attempts: FinishedAttempt[];
  weakTopics: Accuracy[];
  /** Questions asked per subject and per topic, most asked first. */
  subjects: Accuracy[];
  topics: Accuracy[];
};

const MARK_AT_MOST = 20;

/**
 * Student dashboard data. Finished attempts that are not marked yet (for
 * example auto-submitted ones) are marked here first, so the numbers are
 * complete.
 */
export async function getDashboard(): Promise<Dashboard> {
  const listed = await listFinishedAttempts();
  // Use the marked values returned here: re-reading would give the same cached
  // response within one render.
  const marked = new Map<string, Awaited<ReturnType<typeof ensureMarked>>>();
  for (const a of listed.filter((x) => x.score === null).slice(0, MARK_AT_MOST)) marked.set(a.id, await ensureMarked(a.id));
  const attempts = listed.map((a) => {
    const m = marked.get(a.id)?.attempt;
    return m && m.score !== null ? { ...a, score: m.score, correct: m.correct, wrong: m.wrong, skipped: m.skipped } : a;
  });
  return buildDashboard(attempts, await listTopicOutcomes());
}

/**
 * Admin only. The same numbers for any user. Read-only: attempts that are not
 * marked yet stay unmarked (the student's own dashboard marks them).
 */
export async function getUserProgress(userId: string): Promise<Dashboard & { running: number }> {
  await requireAdmin();
  const [attempts, outcomes, running] = await Promise.all([
    listFinishedAttemptsOf(userId),
    listTopicOutcomesOf(userId),
    countRunningAttemptsOf(userId),
  ]);
  return { ...buildDashboard(attempts, outcomes), running };
}

function buildDashboard(attempts: FinishedAttempt[], outcomes: TopicOutcomeRow[]): Dashboard {
  const byVolume = (l: Accuracy[]) => [...l].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  return {
    overview: overview(attempts.filter((a) => a.score !== null).map((a) => ({ score: a.score!, total: a.totalQuestions }))),
    attempts,
    subjects: byVolume(accuracyBy(outcomes.map((o) => ({ groupId: o.subjectName, groupName: o.subjectName, isCorrect: o.isCorrect })))),
    topics: byVolume(
      accuracyBy(outcomes.map((o) => ({ groupId: o.topicId, groupName: `${o.subjectName} › ${o.topicName}`, isCorrect: o.isCorrect }))),
    ),
    weakTopics: weakTopics(
      outcomes.map((o) => ({ groupId: o.topicId, groupName: `${o.subjectName} › ${o.topicName}`, isCorrect: o.isCorrect })),
    ),
  };
}
