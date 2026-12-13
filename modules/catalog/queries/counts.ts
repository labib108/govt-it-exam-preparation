import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export type CatalogCounts = { questions: number; topics: number; subjects: number };

/** Admin only. Row counts for the overview cards. */
export async function getCatalogCounts(): Promise<CatalogCounts> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const count = async (table: "questions" | "topics" | "subjects") => {
    const { count: n, error } = await supabase.from(table).select("id", { count: "exact", head: true });
    if (error) throw new Error("Could not load counts.");
    return n ?? 0;
  };
  const [questions, topics, subjects] = await Promise.all([count("questions"), count("topics"), count("subjects")]);
  return { questions, topics, subjects };
}
