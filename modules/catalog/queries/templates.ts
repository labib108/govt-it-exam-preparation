import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export type ExamTemplate = {
  id: string;
  name: string;
  duration_minutes: number;
  total_questions: number;
  negative_mark: number;
  required_plan: "free" | "paid";
  is_published: boolean;
  subject_mix: Record<string, number>;
};

const columns = "id, name, duration_minutes, total_questions, negative_mark, required_plan, is_published, subject_mix";

export async function listTemplates(): Promise<ExamTemplate[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("exam_templates").select(columns).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load exam templates.");
  return data as ExamTemplate[];
}

export async function getTemplate(id: string): Promise<ExamTemplate | null> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("exam_templates").select(columns).eq("id", id).maybeSingle();
  return (data as ExamTemplate | null) ?? null;
}
