import "server-only";
import { createAdminSupabase } from "@/shared/supabase/admin";

/**
 * Auto-submits the user's running attempts whose time is up. Called whenever
 * attempts are opened or listed. Marking happens later in scoring (Step 4);
 * here only the status and `submitted_at` (= `ends_at`) are set.
 * Callers must have run `requireUser` and pass that user's id.
 */
export async function expireOverdueAttempts(userId: string): Promise<void> {
  const svc = createAdminSupabase();
  const { data: overdue } = await svc
    .from("attempts")
    .select("id, ends_at")
    .eq("user_id", userId)
    .eq("status", "running")
    .lt("ends_at", new Date().toISOString());
  for (const a of overdue ?? []) {
    await svc
      .from("attempts")
      .update({ status: "auto_submitted", submitted_at: a.ends_at })
      .eq("id", a.id)
      .eq("status", "running");
  }
}
