import "server-only";
import { z } from "zod";
import { requireUser } from "@/modules/identity";
import { saveAnswer, submitAttempt } from "./answer-attempt";

const body = z.object({
  pending: z
    .array(z.object({ questionId: z.uuid(), optionId: z.uuid().nullable() }))
    .max(500)
    .default([]),
});

/**
 * The student leaves the exam page (refresh, close, navigate away). Saves the
 * answers still pending in the browser, then submits the attempt (even with
 * no answers): leaving ends the exam, there is no resume. Same checks as any
 * answer or submit.
 */
export async function leaveAttempt(attemptId: string, raw: unknown): Promise<{ submitted: boolean }> {
  const identity = await requireUser();
  const id = z.uuid().safeParse(attemptId);
  const parsed = body.safeParse(raw ?? {});
  if (!id.success || !parsed.success) return { submitted: false };

  for (const p of parsed.data.pending) {
    await saveAnswer({ attemptId: id.data, questionId: p.questionId, optionId: p.optionId });
  }

  void identity;
  const result = await submitAttempt(id.data);
  return { submitted: result.ok };
}
