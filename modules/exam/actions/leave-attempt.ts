import "server-only";
import { z } from "zod";
import { requireUser } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { saveAnswer, submitAttempt } from "./answer-attempt";

const body = z.object({
  pending: z
    .array(z.object({ questionId: z.uuid(), optionId: z.uuid().nullable() }))
    .max(500)
    .default([]),
});

/**
 * The student leaves the exam page (refresh, close, navigate away). Saves the
 * answers still pending in the browser, then: if at least one question is
 * answered the attempt is submitted; if none is, nothing is submitted and the
 * attempt stays running. Same checks as any answer or submit.
 */
export async function leaveAttempt(attemptId: string, raw: unknown): Promise<{ submitted: boolean }> {
  const identity = await requireUser();
  const id = z.uuid().safeParse(attemptId);
  const parsed = body.safeParse(raw ?? {});
  if (!id.success || !parsed.success) return { submitted: false };

  for (const p of parsed.data.pending) {
    await saveAnswer({ attemptId: id.data, questionId: p.questionId, optionId: p.optionId });
  }

  const supabase = await createServerSupabase();
  const { count } = await supabase
    .from("answers")
    .select("id", { count: "exact", head: true })
    .eq("attempt_id", id.data)
    .not("chosen_option_id", "is", null);
  // RLS limits the count to the user's own attempts; identity is checked above.
  void identity;
  if (!count) return { submitted: false };

  const result = await submitAttempt(id.data);
  return { submitted: result.ok };
}
