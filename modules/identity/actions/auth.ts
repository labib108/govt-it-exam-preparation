"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@/shared/supabase/server";
import { homeFor } from "../domain/access";
import { getIdentity } from "../queries/get-identity";

export type AuthState = { error?: string; message?: string };

const credentials = z.object({
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});
const signUpSchema = credentials.extend({
  name: z.string().trim().min(1, "Enter your name.").max(100),
});

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { name: parsed.data.name } },
  });
  if (error) return { error: "Could not create the account. Try a different email." };
  // Email confirmation on: no session yet.
  if (!data.session) return { message: "Check your email to confirm your account, then log in." };

  redirect("/dashboard");
}

export async function logIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // One generic message: do not reveal which part was wrong.
  if (error) return { error: "Invalid email or password." };

  const identity = await getIdentity();
  redirect(identity ? homeFor(identity.role) : "/dashboard");
}

export async function logOut(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/");
}
