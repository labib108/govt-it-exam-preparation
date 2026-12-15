import "server-only";
import { applyListParams, type ListParams } from "@/shared/utils/list-params";
import { attemptStatus } from "../domain/attempt-status";
import { getDashboard, type Dashboard } from "./dashboard";

/** A finished attempt plus its ready-made status label, so the client table needs no server code. */
export type AttemptRow = Dashboard["attempts"][number] & { statusLabel: string; statusTone: "success" | "warning" };

export const ATTEMPT_LIST = {
  sorts: ["templateName", "startedAt", "score"],
  defaultSort: "startedAt",
  defaultDir: "desc",
  filters: ["status"],
} as const;

/** One page of the signed-in student's finished attempts (the list is small, so it is filtered in memory). */
export async function pageAttempts(params: ListParams) {
  const { attempts } = await getDashboard();
  const rows: AttemptRow[] = attempts.map((a) => {
    const { label, tone } = attemptStatus(a.status);
    return { ...a, statusLabel: label, statusTone: tone };
  });
  return applyListParams(rows, params, {
    search: (a) => a.templateName,
    filters: { status: (a, v) => a.status === v },
    sorts: { templateName: (a) => a.templateName, startedAt: (a) => a.startedAt, score: (a) => a.score ?? -Infinity },
  });
}
