"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import type { CatalogState } from "./subjects";

const ids = z.array(z.uuid()).min(1, "Select at least one row.").max(200, "Too many rows at once (max 200).");

const TABLES = {
  subjects: { paths: ["/admin/subjects", "/admin/topics"], inUse: "A subject still has topics. Delete or move them first." },
  topics: { paths: ["/admin/topics", "/admin/subjects"], inUse: "A topic still has questions. Delete or move them first." },
  questions: { paths: ["/admin/questions"], inUse: "A question is used in exam attempts. Deactivate it instead." },
  exam_templates: { paths: ["/admin/templates"], inUse: "Students have attempted one of these exams. Unpublish it instead." },
  notices: { paths: ["/admin/notices", "/notices"], inUse: "These notices are still in use." },
} as const;

type Table = keyof typeof TABLES;

/** Admin only. One statement, so either every row is deleted or none. */
async function deleteMany(table: Table, raw: unknown): Promise<CatalogState> {
  await requireAdmin();
  const parsed = ids.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from(table).delete().in("id", parsed.data).select("id");
  if (error) return { error: error.code === "23503" ? TABLES[table].inUse : "Could not delete. Nothing was removed." };
  for (const path of TABLES[table].paths) revalidatePath(path);
  return { message: `Deleted ${data.length} row${data.length === 1 ? "" : "s"}.` };
}

export async function deleteSubjects(rows: string[]) {
  return deleteMany("subjects", rows);
}
export async function deleteTopics(rows: string[]) {
  return deleteMany("topics", rows);
}
export async function deleteQuestions(rows: string[]) {
  return deleteMany("questions", rows);
}
export async function deleteTemplates(rows: string[]) {
  return deleteMany("exam_templates", rows);
}
export async function deleteNotices(rows: string[]) {
  return deleteMany("notices", rows);
}
