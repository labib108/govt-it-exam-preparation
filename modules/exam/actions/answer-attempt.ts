"use server";

import { z } from "zod";
import { requireUser } from "@/modules/identity";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { createServerSupabase } from "@/shared/supabase/server";
import { canAnswer, type AttemptStatus } from "../domain/timer";
import { expireOverdueAttempts } from "../queries/expire";

export type SaveResult = { ok: true } | { ok: false; error: string; ended?: boolean };

const input = z.object({
  attemptId: z.uuid(),
  questionId: z.uuid(),
  optionId: z.uuid().nullable(),
});

/**
 * Saves one answer at once (last write wins until `ends_at`). Rejects another
 * user's attempt, a non-running or expired attempt, a question outside the
 * attempt and an option of another question. The session client is used, so
 * RLS and the composite foreign keys enforce the same rules a second time.
 */
export async function saveAnswer(raw: z.input<typeof input>): Promise<SaveResult> {
  const identity = await requireUser();
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Invalid answer." };
  const { attemptId, questionId, optionId } = parsed.data;

  const supabase = await createServerSupabase();
  const { data: attempt } = await supabase
    .from("attempts")
    .select("status, ends_at")
    .eq("id", attemptId)
    .eq("user_id", identity.id)
    .maybeSingle();
  if (!attempt) return { ok: false, error: "Attempt not found." };

  if (!canAnswer(attempt.status as AttemptStatus, new Date(attempt.ends_at).getTime(), Date.now())) {
    await expireOverdueAttempts(identity.id);
    return { ok: false, error: "This exam has ended. Answers are no longer accepted.", ended: true };
  }

  // Not upsert: clients may only update `chosen_option_id`, so update first,
  // then insert when the question has no answer row yet.
  const update = () =>
    supabase
      .from("answers")
      .update({ chosen_option_id: optionId })
      .eq("attempt_id", attemptId)
      .eq("question_id", questionId)
      .select("id");
  const first = await update();
  let error = first.error;
  if (!error && first.data?.length === 0) {
    ({ error } = await supabase
      .from("answers")
      .insert({ attempt_id: attemptId, question_id: questionId, chosen_option_id: optionId }));
    // 23505: a parallel save created the row first, so update it now.
    if (error?.code === "23505") ({ error } = await update());
  }
  if (error) {
    // 23503 = foreign key: question not in the attempt, or option not of that question.
    if (error.code === "23503") return { ok: false, error: "That question or option is not part of this exam." };
    if (error.code === "42501") return { ok: false, error: "This exam has ended. Answers are no longer accepted.", ended: true };
    return { ok: false, error: "Could not save the answer." };
  }
  return { ok: true };
}

/**
 * Finishes the attempt. Idempotent: an already finished attempt stays as it
 * is. Past `ends_at` the status is `auto_submitted`. Marking is Step 4.
 */
export async function submitAttempt(attemptId: string): Promise<SaveResult> {
  const identity = await requireUser();
  const id = z.uuid().safeParse(attemptId);
  if (!id.success) return { ok: false, error: "Attempt not found." };

  const supabase = await createServerSupabase();
  const { data: attempt } = await supabase
    .from("attempts")
    .select("status, ends_at")
    .eq("id", id.data)
    .eq("user_id", identity.id)
    .maybeSingle();
  if (!attempt) return { ok: false, error: "Attempt not found." };
  if (attempt.status !== "running") return { ok: true };

  const now = Date.now();
  const endsAt = new Date(attempt.ends_at).getTime();
  const late = now > endsAt;
  const { error } = await createAdminSupabase()
    .from("attempts")
    .update({
      status: late ? "auto_submitted" : "submitted",
      submitted_at: new Date(late ? endsAt : now).toISOString(),
    })
    .eq("id", id.data)
    .eq("user_id", identity.id)
    .eq("status", "running");
  if (error) return { ok: false, error: "Could not submit the exam." };
  return { ok: true };
}
