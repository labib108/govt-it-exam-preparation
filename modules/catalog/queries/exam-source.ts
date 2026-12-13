import "server-only";
import { requireUser } from "@/modules/identity";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { createServerSupabase } from "@/shared/supabase/server";
import type { ExamTemplate } from "./templates";

const columns = "id, name, duration_minutes, total_questions, negative_mark, required_plan, is_published, subject_mix";

/** Published exam templates, for any signed-in user (RLS also limits students to these). */
export async function listPublishedTemplates(): Promise<ExamTemplate[]> {
  await requireUser();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("exam_templates")
    .select(columns)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load exams.");
  return data as ExamTemplate[];
}

export async function getPublishedTemplate(id: string): Promise<ExamTemplate | null> {
  await requireUser();
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("exam_templates")
    .select(columns)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  return (data as ExamTemplate | null) ?? null;
}

const PAGE = 1000;

/**
 * Active question ids per subject, for building an attempt. Students cannot
 * read `questions`, so this uses the service role; it returns ids only, and
 * only after a login check.
 */
export async function listActiveQuestionIds(subjectIds: string[]): Promise<Record<string, string[]>> {
  await requireUser();
  const pools: Record<string, string[]> = Object.fromEntries(subjectIds.map((id) => [id, []]));
  if (subjectIds.length === 0) return pools;

  const svc = createAdminSupabase();
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await svc
      .from("questions")
      .select("id, topics!inner(subject_id)")
      .eq("is_active", true)
      .in("topics.subject_id", subjectIds)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load questions.");
    for (const row of data as unknown as { id: string; topics: { subject_id: string } }[]) {
      pools[row.topics.subject_id]?.push(row.id);
    }
    if (data.length < PAGE) break;
  }
  return pools;
}
