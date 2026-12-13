import type { SupabaseClient } from "@supabase/supabase-js";

/** Which Supabase client server code sees as "the current request's session". */
export const session: { client: SupabaseClient | null } = { client: null };
