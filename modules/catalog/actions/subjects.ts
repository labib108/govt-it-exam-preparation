"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { subjectSchema, topicSchema } from "../domain/schemas";

export type CatalogState = { error?: string; message?: string; details?: string[] };

const idSchema = z.object({ id: z.uuid() });
const first = (e: z.ZodError) => e.issues[0].message;

/** Maps Postgres errors to messages safe to show an admin. */
function dbMessage(error: { code?: string }, fallback: string): string {
  if (error.code === "23505") return "That name already exists.";
  if (error.code === "23503") return "It is still in use by other items. Remove those first.";
  return fallback;
}

export async function createSubject(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const parsed = subjectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: first(parsed.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("subjects").insert(parsed.data);
  if (error) return { error: dbMessage(error, "Could not save the subject.") };
  revalidatePath("/admin/subjects");
  return { message: "Subject added." };
}

export async function updateSubject(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData);
  const id = idSchema.safeParse(raw);
  const parsed = subjectSchema.safeParse(raw);
  if (!id.success) return { error: first(id.error) };
  if (!parsed.success) return { error: first(parsed.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("subjects").update(parsed.data).eq("id", id.data.id);
  if (error) return { error: dbMessage(error, "Could not save the subject.") };
  revalidatePath("/admin/subjects");
  return { message: "Saved." };
}

export async function deleteSubject(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = idSchema.safeParse(Object.fromEntries(formData));
  if (!id.success) return { error: first(id.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("subjects").delete().eq("id", id.data.id);
  if (error) return { error: dbMessage(error, "Could not delete the subject.") };
  revalidatePath("/admin/subjects");
  return { message: "Subject deleted." };
}

export async function createTopic(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const parsed = topicSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: first(parsed.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("topics").insert(parsed.data);
  if (error) return { error: dbMessage(error, "Could not save the topic.") };
  revalidatePath("/admin/subjects");
  return { message: "Topic added." };
}

export async function updateTopic(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData);
  const id = idSchema.safeParse(raw);
  const name = topicSchema.pick({ name: true }).safeParse(raw);
  if (!id.success) return { error: first(id.error) };
  if (!name.success) return { error: first(name.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("topics").update(name.data).eq("id", id.data.id);
  if (error) return { error: dbMessage(error, "Could not save the topic.") };
  revalidatePath("/admin/subjects");
  return { message: "Saved." };
}

export async function deleteTopic(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = idSchema.safeParse(Object.fromEntries(formData));
  if (!id.success) return { error: first(id.error) };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("topics").delete().eq("id", id.data.id);
  if (error) return { error: dbMessage(error, "Could not delete the topic.") };
  revalidatePath("/admin/subjects");
  return { message: "Topic deleted." };
}
