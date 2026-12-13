"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { parseNotice } from "../domain/notices";
import type { CatalogState } from "./subjects";

export async function saveNotice(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw !== "" ? idRaw : null;
  if (id && !z.uuid().safeParse(id).success) return { error: "Invalid notice id." };

  const parsed = parseNotice({
    title: formData.get("title"),
    slug: formData.get("slug") ?? "",
    body: formData.get("body"),
    is_published: formData.get("is_published") === "on",
  });
  if (!parsed.ok) return { error: parsed.error };

  const supabase = await createServerSupabase();
  const { error } = id
    ? await supabase.from("notices").update(parsed.value).eq("id", id)
    : await supabase.from("notices").insert(parsed.value);
  if (error) {
    return { error: error.code === "23505" ? "Another notice already uses this web address." : "Could not save the notice." };
  }
  revalidatePath("/admin/notices");
  revalidatePath("/notices");
  redirect("/admin/notices?saved=1");
}

export async function deleteNotice(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Invalid notice id." };
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("notices").delete().eq("id", id.data);
  if (error) return { error: "Could not delete the notice." };
  revalidatePath("/admin/notices");
  revalidatePath("/notices");
  redirect("/admin/notices");
}
