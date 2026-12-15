import "server-only";
import { createServerSupabase } from "@/shared/supabase/server";
import { requireAdmin } from "../guards";
import { isPlan, isRole, type Plan, type Role } from "../domain/permissions";

export type UserRow = { id: string; name: string; role: Role; plan: Plan; created_at: string; updated_at: string };

/** Admin only. Read-only list of profiles (RLS also limits it to admins). */
export async function listUsers(): Promise<UserRow[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, role, plan, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("Could not load users.");
  return data.flatMap((p) =>
    isRole(p.role) && isPlan(p.plan) ? [{ id: p.id, name: p.name ?? "", role: p.role, plan: p.plan, created_at: p.created_at, updated_at: p.updated_at }] : [],
  );
}
