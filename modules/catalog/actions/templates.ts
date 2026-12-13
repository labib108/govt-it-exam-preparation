"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { templateSchema, type TemplateInput } from "../domain/schemas";
import type { CatalogState } from "./subjects";

const MIX_PREFIX = "mix_";
const TOPIC_PREFIX = "tc_";

type Supabase = Awaited<ReturnType<typeof createServerSupabase>>;

/** Counts of active questions per topic id. Admin RLS lets admins read `questions`. */
async function activeCounts(supabase: Supabase, topicIds: string[]): Promise<Record<string, number> | null> {
  const results = await Promise.all(
    topicIds.map((id) =>
      supabase.from("questions").select("id", { count: "exact", head: true }).eq("topic_id", id).eq("is_active", true),
    ),
  );
  if (results.some((r) => r.error)) return null;
  return Object.fromEntries(topicIds.map((id, i) => [id, results[i].count ?? 0]));
}

/** Checks that the ids exist, topics belong to the subject, and the pools are big enough. */
async function checkSources(supabase: Supabase, t: TemplateInput): Promise<string | null> {
  const subjects = await supabase.from("subjects").select("id");
  const topics = await supabase.from("topics").select("id, subject_id");
  if (subjects.error || topics.error) return "Could not check subjects and topics.";
  const knownSubjects = new Set(subjects.data.map((s) => s.id));
  const topicSubject = new Map(topics.data.map((x) => [x.id, x.subject_id]));

  switch (t.kind) {
    case "legacy_mix":
      return Object.keys(t.subject_mix).some((sid) => !knownSubjects.has(sid))
        ? "The mix contains an unknown subject."
        : null;
    case "topic_wise": {
      const topicId = t.config.topic_id as string;
      if (!topicSubject.has(topicId)) return "Choose a topic.";
      const counts = await activeCounts(supabase, [topicId]);
      if (!counts) return "Could not check the questions.";
      return counts[topicId] < t.total_questions
        ? `This topic has ${counts[topicId]} active question(s), but the exam needs ${t.total_questions}.`
        : null;
    }
    case "subject_random": {
      const subjectId = t.config.subject_id as string;
      if (!knownSubjects.has(subjectId)) return "Choose a subject.";
      const ids = topics.data.filter((x) => x.subject_id === subjectId).map((x) => x.id);
      const counts = await activeCounts(supabase, ids);
      if (!counts) return "Could not check the questions.";
      const have = Object.values(counts).reduce((a, b) => a + b, 0);
      return have < t.total_questions
        ? `This subject has ${have} active question(s), but the exam needs ${t.total_questions}.`
        : null;
    }
    case "subject_custom": {
      const subjectId = t.config.subject_id as string;
      if (!knownSubjects.has(subjectId)) return "Choose a subject.";
      const wanted = t.config.topic_counts as Record<string, number>;
      if (Object.keys(wanted).some((id) => topicSubject.get(id) !== subjectId)) {
        return "Every chosen topic must belong to the chosen subject.";
      }
      const counts = await activeCounts(supabase, Object.keys(wanted));
      if (!counts) return "Could not check the questions.";
      const short = Object.entries(wanted).find(([id, n]) => counts[id] < n);
      return short ? `A chosen topic has ${counts[short[0]]} active question(s), but you asked for ${short[1]}.` : null;
    }
  }
}

/** Reads `<prefix><id>` form fields into id -> count. Blank or 0 means not part of the exam. */
function readCounts(formData: FormData, prefix: string): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith(prefix) || typeof value !== "string" || value.trim() === "") continue;
    const count = Number(value);
    if (!Number.isFinite(count)) return null;
    if (count !== 0) out[key.slice(prefix.length)] = count;
  }
  return out;
}

export async function saveTemplate(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id && !z.uuid().safeParse(id).success) return { error: "Invalid template id." };

  const subject_mix = readCounts(formData, MIX_PREFIX);
  const topic_counts = readCounts(formData, TOPIC_PREFIX);
  if (!subject_mix || !topic_counts) return { error: "Counts must be numbers." };

  const parsed = templateSchema.safeParse({
    name: formData.get("name"),
    kind: formData.get("kind") ?? "legacy_mix",
    duration_minutes: formData.get("duration_minutes"),
    total_questions: formData.get("total_questions"),
    negative_mark: formData.get("negative_mark"),
    required_plan: formData.get("required_plan"),
    is_published: formData.get("is_published") === "on",
    topic_id: formData.get("topic_id") || undefined,
    subject_id: formData.get("subject_id") || undefined,
    topic_counts,
    subject_mix,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const problem = await checkSources(supabase, parsed.data);
  if (problem) return { error: problem };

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
