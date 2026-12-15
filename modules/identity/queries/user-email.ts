import "server-only";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { requireAdmin } from "../guards";

/** Admin only. Sign-in email and last sign-in time of one user (kept in auth, not in profiles). */
export async function getUserAuthInfo(id: string): Promise<{ email: string; lastSignInAt: string | null }> {
  await requireAdmin();
  const { data, error } = await createAdminSupabase().auth.admin.getUserById(id);
  if (error || !data.user) return { email: "", lastSignInAt: null };
  return { email: data.user.email ?? "", lastSignInAt: data.user.last_sign_in_at ?? null };
}
