import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export type Subject = { id: string; name: string; sort_order: number };
export type Topic = { id: string; subject_id: string; name: string };

export async function listSubjects(): Promise<Subject[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("subjects")
    .select("id, name, sort_order")
    .order("sort_order")
    .order("name");
  if (error) throw new Error("Could not load subjects.");
  return data;
}

export async function listTopics(opts: { subjectId?: string } = {}): Promise<Topic[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  let query = supabase.from("topics").select("id, subject_id, name").order("name");
  if (opts.subjectId) query = query.eq("subject_id", opts.subjectId);
  const { data, error } = await query;
  if (error) throw new Error("Could not load topics.");
  return data;
}
