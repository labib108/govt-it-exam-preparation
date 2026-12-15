"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { publicEnv } from "@/shared/config/env";
import { createServerSupabase } from "@/shared/supabase/server";
import { nameSchema, passwordSchema } from "../domain/profile";
import { getIdentity } from "../queries/get-identity";

export type ProfileState = { error?: string; message?: string };

/** Updates the signed-in user's own name. The id always comes from the session. */
export async function updateName(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const identity = await getIdentity();
  if (!identity) return { error: "Please log in again." };

  const parsed = nameSchema.safeParse({ name: formData.get("name") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  // RLS (profiles_update_own) and the column grant allow only `name` on the own row.
  const { error } = await supabase.from("profiles").update({ name: parsed.data.name }).eq("id", identity.id);
  if (error) return { error: "Could not save your name. Try again." };

  revalidatePath("/", "layout");
  return { message: "Profile saved." };
}

/** Changes the signed-in user's own password after checking the current one. */
export async function changePassword(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const identity = await getIdentity();
  if (!identity) return { error: "Please log in again." };

  const parsed = passwordSchema.safeParse({
    current: formData.get("current") ?? "",
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const { data: auth } = await supabase.auth.getUser();

  // Verify the old password with a throwaway client so the user's own session cookies are untouched.
  const env = publicEnv();
  const probe = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: wrong } = await probe.auth.signInWithPassword({ email: auth.user?.email ?? "", password: parsed.data.current });
  if (wrong) return { error: "Current password is incorrect." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  return { message: "Password changed." };
}
