"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { templateSchema } from "../domain/schemas";
import type { CatalogState } from "./subjects";

const MIX_PREFIX = "mix_";

export async function saveTemplate(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id && !z.uuid().safeParse(id).success) return { error: "Invalid template id." };

  // Blank or 0 means the subject is not part of this exam.
  const subject_mix: Record<string, number> = {};
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith(MIX_PREFIX) || typeof value !== "string" || value.trim() === "") continue;
    const count = Number(value);
    if (!Number.isFinite(count)) return { error: "Subject counts must be numbers." };
    if (count !== 0) subject_mix[key.slice(MIX_PREFIX.length)] = count;
  }

  const parsed = templateSchema.safeParse({
    name: formData.get("name"),
    duration_minutes: formData.get("duration_minutes"),
    total_questions: formData.get("total_questions"),
    negative_mark: formData.get("negative_mark"),
    required_plan: formData.get("required_plan"),
    is_published: formData.get("is_published") === "on",
    subject_mix,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const { data: subjects, error: subjectsError } = await supabase.from("subjects").select("id");
  if (subjectsError) return { error: "Could not check subjects." };
  const known = new Set(subjects.map((s) => s.id));
  if (Object.keys(parsed.data.subject_mix).some((sid) => !known.has(sid))) {
    return { error: "The mix contains an unknown subject." };
  }

  const { error } = id
    ? await supabase.from("exam_templates").update(parsed.data).eq("id", id)
    : await supabase.from("exam_templates").insert(parsed.data);
  if (error) return { error: "Could not save the template." };
  revalidatePath("/admin/templates");
  redirect("/admin/templates?saved=1");
}

export async function deleteTemplate(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Invalid template id." };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("exam_templates").delete().eq("id", id.data);
  if (error) {
    return {
      error:
        error.code === "23503"
          ? "Students have attempted this exam. Unpublish it instead."
          : "Could not delete the template.",
    };
  }
  revalidatePath("/admin/templates");
  redirect("/admin/templates");
}
