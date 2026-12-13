import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

/** Admin only. Total number of exam attempts. */
export async function countAttempts(): Promise<number> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { count, error } = await supabase.from("attempts").select("id", { count: "exact", head: true });
  if (error) throw new Error("Could not count attempts.");
  return count ?? 0;
}
