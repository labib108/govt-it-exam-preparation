import "server-only";
import { createServerSupabase } from "@/shared/supabase/server";

/** Sign-in email of the signed-in user (kept in auth, not in profiles), or "". */
export async function getOwnEmail(): Promise<string> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? "";
}
