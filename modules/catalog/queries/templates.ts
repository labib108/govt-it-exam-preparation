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
  kind: "topic_wise" | "subject_random" | "subject_custom" | "legacy_mix";
  config: Record<string, unknown>;
  subject_mix: Record<string, number>;
};

export type AdminTemplate = ExamTemplate & { created_at: string; updated_at: string; created_by: string | null };

export const TEMPLATE_COLUMNS =
  "id, name, duration_minutes, total_questions, negative_mark, required_plan, is_published, kind, config, subject_mix";
const columns = TEMPLATE_COLUMNS;
/** Admin list only: students never get audit columns. */
const adminColumns = `${TEMPLATE_COLUMNS}, created_at, updated_at, created_by`;

export async function listTemplates(): Promise<AdminTemplate[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("exam_templates").select(adminColumns).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load exam templates.");
  return data as unknown as AdminTemplate[];
}

export async function getTemplate(id: string): Promise<ExamTemplate | null> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("exam_templates").select(columns).eq("id", id).maybeSingle();
  return (data as ExamTemplate | null) ?? null;
}
