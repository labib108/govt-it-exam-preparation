import "server-only";
import { createServerSupabase } from "@/shared/supabase/server";
import { requireAdmin } from "../guards";

/** Admin only. Number of student profiles. */
export async function countStudents(): Promise<number> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { count, error } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student");
  if (error) throw new Error("Could not count students.");
  return count ?? 0;
}
