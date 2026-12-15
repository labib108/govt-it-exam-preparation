"use server";

import { revalidatePath } from "next/cache";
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
    password: formData.get("password") ?? "",
    confirm: formData.get("confirm") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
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
