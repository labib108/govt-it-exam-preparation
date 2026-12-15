import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export type ImportRecord = {
  id: string;
  file_name: string;
  total_rows: number;
  imported_count: number;
  duplicate_count: number;
  status: "active" | "undone";
  created_at: string;
  updated_at: string;
  created_by: string | null;
};

export async function listImports(): Promise<ImportRecord[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("imports")
    .select("id, file_name, total_rows, imported_count, duplicate_count, status, created_at, updated_at, created_by")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Could not load import history.");
  return data as ImportRecord[];
}
