"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getPublishedTemplate, listPools } from "@/modules/catalog";
import { canStartTemplate, requireUser } from "@/modules/identity";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { NotEnoughQuestionsError, poolSource, selectForTemplate, type StartChoice } from "../domain/selection";
import { expireOverdueAttempts } from "../queries/expire";

export type StartResult = { attemptId: string } | { error: string };

/**
 * Starts an attempt, or resumes the user's running one for that template.
 * Checks login, a published template and the plan, then freezes the selected
 * questions into `attempt_questions` and sets `ends_at` from the server clock.
 */
export async function startAttempt(templateId: string, choice: StartChoice = {}): Promise<StartResult> {
  const identity = await requireUser();
  const id = z.uuid().safeParse(templateId);
  if (!id.success) return { error: "Exam not found." };

  const template = await getPublishedTemplate(id.data);
  if (!template) return { error: "Exam not found." };
  if (!canStartTemplate(identity.plan, template.required_plan)) {
    return { error: "Your plan does not include this exam." };
  }

  await expireOverdueAttempts(identity.id);
  const svc = createAdminSupabase();

  const existing = await svc
    .from("attempts")
    .select("id")
    .eq("user_id", identity.id)
    .eq("template_id", template.id)
    .eq("status", "running")
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing.data) return { attemptId: existing.data.id };

  if (template.kind === "topic_wise" && !z.uuid().safeParse(choice.topicId).success) {
    return { error: "Choose a topic to start this exam." };
  }
  if (template.kind === "subject_random" && !z.uuid().safeParse(choice.subjectId).success) {
    return { error: "Choose a subject to start this exam." };
  }

  let questionIds: string[];
  try {
    const pools = await listPools(poolSource(template, choice));
    questionIds = selectForTemplate(template, pools, choice);
  } catch (e) {
    if (e instanceof NotEnoughQuestionsError) {
      return { error: "This exam cannot start yet: it does not have enough questions. Please try later." };
    }
    if (e instanceof Error && e.message.includes("config is invalid")) {
      return { error: "This exam is not set up correctly. Please try later." };
    }
    throw e;
  }
  if (questionIds.length !== template.total_questions) {
    return { error: "This exam is not set up correctly. Please try later." };
  }

  const startedAt = new Date();
  const endsAt = new Date(startedAt.getTime() + template.duration_minutes * 60_000);
  const attempt = await svc
    .from("attempts")
    .insert({
      user_id: identity.id,
      template_id: template.id,
      started_at: startedAt.toISOString(),
      ends_at: endsAt.toISOString(),
    })
    .select("id")
    .single();
  if (attempt.error) {
    // 23505: a parallel start won (one running attempt per template); resume it.
    if (attempt.error.code === "23505") {
      const winner = await svc
        .from("attempts")
        .select("id")
        .eq("user_id", identity.id)
        .eq("template_id", template.id)
        .eq("status", "running")
        .maybeSingle();
      if (winner.data) return { attemptId: winner.data.id };
    }
    return { error: "Could not start the exam. Please try again." };
  }

  const frozen = await svc.from("attempt_questions").insert(
    questionIds.map((question_id, i) => ({ attempt_id: attempt.data.id, question_id, position: i + 1 })),
  );
  if (frozen.error) {
    await svc.from("attempts").delete().eq("id", attempt.data.id);
    return { error: "Could not start the exam. Please try again." };
  }
  return { attemptId: attempt.data.id };
}

export type StartState = { error?: string };

/** Form action for the Start / Resume buttons. */
export async function startExam(_prev: StartState, formData: FormData): Promise<StartState> {
  const pick = (key: string) => String(formData.get(key) ?? "") || undefined;
  const result = await startAttempt(String(formData.get("template_id") ?? ""), {
    topicId: pick("topic_id"),
    subjectId: pick("subject_id"),
  });
  if ("error" in result) return { error: result.error };
  redirect(`/exam/${result.attemptId}`);
}
