"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { LABELS, questionSchema } from "../domain/schemas";
import type { CatalogState } from "./subjects";

export async function saveQuestion(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id && !z.uuid().safeParse(id).success) return { error: "Invalid question id." };

  const parsed = questionSchema.safeParse({
    topic_id: formData.get("topic_id"),
    text: formData.get("text"),
    explanation: formData.get("explanation") ?? "",
    difficulty: formData.get("difficulty") ?? 2,
    source: formData.get("source"),
    exam_tag: formData.get("exam_tag"),
    is_active: formData.get("is_active") === "on",
    options: LABELS.map((l) => formData.get(`option_${l}`) ?? ""),
    correct: formData.get("correct"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const q = parsed.data;
  const supabase = await createServerSupabase();
  const { error } = await supabase.rpc("save_question", {
    p_id: id as string,
    p_topic_id: q.topic_id,
    p_text: q.text,
    p_difficulty: q.difficulty,
    p_explanation: q.explanation,
    p_source: q.source as string,
    p_exam_tag: q.exam_tag as string,
    p_is_active: q.is_active,
    p_options: q.options,
    p_correct: q.correct,
  });
  if (error) {
    return { error: error.code === "23503" ? "That topic no longer exists." : "Could not save the question." };
  }
  revalidatePath("/admin/questions");
  if (formData.get("intent") === "another") return { message: "Question saved." };
  redirect("/admin/questions?saved=1");
}

export async function deleteQuestion(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Invalid question id." };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("questions").delete().eq("id", id.data);
  if (error) {
    return {
      error:
        error.code === "23503"
          ? "This question is used in exam attempts. Deactivate it instead."
          : "Could not delete the question.",
    };
  }
  revalidatePath("/admin/questions");
  redirect("/admin/questions");
}
