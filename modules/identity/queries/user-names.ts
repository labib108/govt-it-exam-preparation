import "server-only";
import { createServerSupabase } from "@/shared/supabase/server";
import { requireAdmin } from "../guards";

/** Admin only. Maps profile ids to display names, for "Created by" columns. */
export async function getUserNames(ids: (string | null)[]): Promise<Map<string, string>> {
  await requireAdmin();
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (unique.length === 0) return new Map();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("profiles").select("id, name").in("id", unique);
  if (error) throw new Error("Could not load user names.");
  return new Map(data.map((p) => [p.id, p.name || "Unnamed"]));
}
