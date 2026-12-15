import "server-only";
import { createServerSupabase } from "@/shared/supabase/server";
import { isPlan, isRole, type Identity } from "../domain/permissions";

/**
 * The signed-in user with role and plan, or null.
 * Identity is verified with the auth server, then role and plan are read from
 * `profiles` (RLS: a user reads only their own row). Never from client input
 * or editable user metadata.
 */
export async function getIdentity(): Promise<Identity | null> {
  const supabase = await createServerSupabase();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, role, plan")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!profile || !isRole(profile.role) || !isPlan(profile.plan)) return null;

  return { id: profile.id, name: profile.name, role: profile.role, plan: profile.plan };
}
