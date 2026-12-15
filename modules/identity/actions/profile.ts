"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/shared/config/env";
import { createServerSupabase } from "@/shared/supabase/server";
import { profileSchema } from "../domain/profile";
import { getIdentity } from "../queries/get-identity";

export type ProfileState = { error?: string; message?: string };

/** Updates the signed-in user's own name and, if given, password. The id always comes from the session. */
export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const identity = await getIdentity();
  if (!identity) return { error: "Please log in again." };

  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
    current: formData.get("current") ?? "",
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();

  if (parsed.data.password) {
    // Verify the old password first, with a throwaway client so the user's own session cookies are untouched.
    const { data: auth } = await supabase.auth.getUser();
    const env = publicEnv();
    const probe = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: wrong } = await probe.auth.signInWithPassword({ email: auth.user?.email ?? "", password: parsed.data.current });
    if (wrong) return { error: "Current password is incorrect." };
  }

  // RLS (profiles_update_own) and the column grant allow only `name` on the own row.
  const { error } = await supabase.from("profiles").update({ name: parsed.data.name }).eq("id", identity.id);
  if (error) return { error: "Could not save your details. Try again." };

  if (parsed.data.password) {
    const { error: pwError } = await supabase.auth.updateUser({ password: parsed.data.password });
    if (pwError) return { error: pwError.message };
  }

  revalidatePath("/", "layout");
  return { message: "Settings saved." };
}
