"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import type { CatalogState } from "./subjects";

/** Deletes every question of one import. Refused if any is used in an attempt. */
export async function undoImport(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return { error: "Invalid import id." };
  if (formData.get("confirm") !== "on") return { error: "Tick the box to confirm." };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.rpc("undo_import", { p_import_id: id.data });
  if (error) {
    if (/in use/.test(error.message)) {
      return { error: "Some of these questions are already used in exam attempts, so this import cannot be undone." };
    }
    if (/already undone/.test(error.message)) return { error: "This import was already undone." };
    return { error: "Could not undo the import." };
  }
  revalidatePath("/admin/questions/import");
  revalidatePath("/admin/questions");
  return { message: `Import undone. ${data} question(s) removed.` };
}
