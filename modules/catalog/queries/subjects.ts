import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

type Audit = { created_at: string; updated_at: string; created_by: string | null };
export type Subject = { id: string; name: string; sort_order: number } & Audit;
export type Topic = { id: string; subject_id: string; name: string } & Audit;

export async function listSubjects(): Promise<Subject[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, name, sort_order, created_at, updated_at, created_by")
    .order("sort_order")
    .order("name");
  if (error) throw new Error("Could not load subjects.");
  return data;
}

/** Admin only. Number of questions in each topic (topic id -> count). */
export async function countQuestionsByTopic(): Promise<Map<string, number>> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("topics").select("id, questions(count)");
  if (error) throw new Error("Could not count questions.");
  const rows = data as unknown as { id: string; questions: { count: number }[] }[];
  return new Map(rows.map((t) => [t.id, t.questions[0]?.count ?? 0]));
}

export async function listTopics(opts: { subjectId?: string } = {}): Promise<Topic[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  let query = supabase.from("topics").select("id, subject_id, name, created_at, updated_at, created_by").order("name");
  if (opts.subjectId) query = query.eq("subject_id", opts.subjectId);
  const { data, error } = await query;
  if (error) throw new Error("Could not load topics.");
  return data;
}
