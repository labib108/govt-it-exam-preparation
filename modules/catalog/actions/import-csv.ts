"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { parseQuestionCsv } from "../domain/csv";
import { resolveRows, type TopicRef } from "../domain/resolve";
import type { CatalogState } from "./subjects";

const MAX_BYTES = 1_000_000;
const MAX_LISTED_ERRORS = 50;

/**
 * Imports questions from a CSV file. All or nothing: if any row is invalid or
 * names an unknown subject/topic, nothing is saved and every problem is listed.
 */
export async function importQuestionsCsv(_prev: CatalogState, formData: FormData): Promise<CatalogState> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file." };
  if (file.size > MAX_BYTES) return { error: "The file is too large (max 1 MB)." };

  const parsed = parseQuestionCsv(await file.text());
  const problems = [...parsed.errors];

  const supabase = await createServerSupabase();
  let resolvedRows: ReturnType<typeof resolveRows>["resolved"] = [];
  if (parsed.rows.length > 0) {
    const { data, error } = await supabase.from("topics").select("id, name, subjects(name)");
    if (error) return { error: "Could not read the catalog." };
    const catalog: TopicRef[] = (data as unknown as { id: string; name: string; subjects: { name: string } | null }[])
      .filter((t) => t.subjects)
      .map((t) => ({ topicId: t.id, topic: t.name, subject: t.subjects!.name }));
    const resolution = resolveRows(parsed.rows, catalog);
    resolvedRows = resolution.resolved;
    problems.push(...resolution.errors);
  }

  if (problems.length > 0) {
    problems.sort((a, b) => a.line - b.line);
    const listed = problems.slice(0, MAX_LISTED_ERRORS).map((p) => `Line ${p.line}: ${p.message}`);
    if (problems.length > MAX_LISTED_ERRORS) listed.push(`…and ${problems.length - MAX_LISTED_ERRORS} more.`);
    return { error: `Nothing was imported. ${problems.length} problem(s) found.`, details: listed };
  }
  if (resolvedRows.length === 0) return { error: "The file has no question rows." };

  const { data, error } = await supabase.rpc("import_questions", { p_rows: resolvedRows });
  if (error) return { error: "Import failed and nothing was saved. Check the file and try again." };
  revalidatePath("/admin/questions");
  return { message: `Imported ${data} question(s).` };
}
