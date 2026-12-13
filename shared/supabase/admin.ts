import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/shared/config/env";
import { serverEnv } from "@/shared/config/server-env";

/**
 * Service-role client: bypasses RLS. Server-only (marking, imports, lifecycle
 * writes). Callers must have checked login, role and plan first.
 */
export function createAdminSupabase() {
  return createClient(publicEnv().NEXT_PUBLIC_SUPABASE_URL, serverEnv().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
