"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { parseQuestionCsv } from "../domain/csv";
import { describeDuplicate, type DuplicateInfo, type DuplicateRow } from "../domain/duplicates";
import { resolveRows, subjectKey, topicKey, type ImportRow, type NewTopic, type ResolvedRow, type SubjectRef, type TopicRef } from "../domain/resolve";

const MAX_BYTES = 1_000_000;
const IMPORT_BATCH = 200;
const MAX_LISTED = 50;

export type ImportPreview = {
  fileName: string;
  totalRows: number;
  newCount: number;
  /** Subjects and topics the import will create because the file names them but they do not exist. */
  newTopics: NewTopic[];
  /** The same, grouped by subject for display. */
  newGroups: { subject: string; isNewSubject: boolean; topics: string[] }[];
  duplicates: DuplicateInfo[];
  /** Duplicates beyond the listed ones. */
  moreDuplicates: number;
};

export type ImportState = {
  error?: string;
  message?: string;
  details?: string[];
  preview?: ImportPreview;
};

/**
 * Two steps from one form. intent "preview": validate, check duplicates against
 * the whole bank and the file, change nothing. intent "import": the same checks
 * again on the server, then save. Any invalid row or unknown subject/topic
 * blocks the whole file; duplicates are skipped, not errors.
 */
export async function runCsvImport(_prev: ImportState, formData: FormData): Promise<ImportState> {
  await requireAdmin();

  const intent = formData.get("intent") === "import" ? "import" : "preview";
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file." };
  if (file.size > MAX_BYTES) return { error: "The file is too large (max 1 MB)." };
  const fileName = file.name.slice(0, 200) || "import.csv";

  const parsed = parseQuestionCsv(await file.text());
  const problems = [...parsed.errors];

  const supabase = await createServerSupabase();
  let resolved: ResolvedRow[] = [];
  let newTopics: NewTopic[] = [];
  let subjects: SubjectRef[] = [];
  if (parsed.rows.length > 0) {
    const { data, error } = await supabase.from("subjects").select("id, name, topics(id, name)");
    if (error) return { error: "Could not read the catalog." };
    const rows = data as unknown as { id: string; name: string; topics: { id: string; name: string }[] }[];
    subjects = rows.map((s) => ({ subjectId: s.id, subject: s.name }));
    const catalog: TopicRef[] = rows.flatMap((s) => s.topics.map((t) => ({ topicId: t.id, topic: t.name, subject: s.name })));
    const resolution = resolveRows(parsed.rows, catalog, subjects);
    resolved = resolution.resolved;
    newTopics = resolution.newTopics;
    problems.push(...resolution.errors);
  }

  if (problems.length > 0) {
    problems.sort((a, b) => a.line - b.line);
    const listed = problems.slice(0, MAX_LISTED).map((p) => `Line ${p.line}: ${p.message}`);
    if (problems.length > MAX_LISTED) listed.push(`…and ${problems.length - MAX_LISTED} more.`);
    return { error: `Nothing was imported. ${problems.length} problem(s) found.`, details: listed };
  }
  if (resolved.length === 0) return { error: "The file has no question rows." };

  if (intent === "import") {
    const created = await createMissingTopics(supabase, subjects, newTopics);
    if ("error" in created) return { error: created.error };
    const ids = created.topicIds;
    for (const r of resolved) r.topic_id ??= ids.get(topicKey(r.subject, r.topic)) ?? null;
    const rpcRows: ImportRow[] = resolved.map((r) => ({
      topic_id: r.topic_id!,
      text: r.text,
      explanation: r.explanation,
      options: r.options,
      correct: r.correct,
      difficulty: r.difficulty,
      exam_tag: r.exam_tag,
    }));
    // Batches stay under the API statement timeout. All batches share one import
    // record; if any batch fails the whole import is undone.
    let importId: string | null = null;
    let imported = 0;
    let duplicates = 0;
    for (let i = 0; i < rpcRows.length; i += IMPORT_BATCH) {
      const { data, error } = await supabase.rpc("import_questions", {
        p_file_name: fileName,
        p_total_rows: rpcRows.length,
        p_rows: rpcRows.slice(i, i + IMPORT_BATCH),
        ...(importId ? { p_import_id: importId } : {}),
      });
      if (error || !data) {
        console.error("import_questions failed", error);
        let rolledBack = false;
        if (importId) {
          const undo = await supabase.rpc("undo_import", { p_import_id: importId });
          rolledBack = !undo.error;
        }
        return {
          error: rolledBack || !importId
            ? "Import failed and nothing was saved. Check the file and try again."
            : "Import failed and could not be undone. Use Undo in the import history.",
          details: error ? [`Database said: ${error.message} (${error.code})`] : undefined,
        };
      }
      const batch = data as { import_id: string; imported: number; duplicates: number };
      importId = batch.import_id;
      imported += batch.imported;
      duplicates += batch.duplicates;
    }
    const result = { imported, duplicates };
    revalidatePath("/admin/imports");
    revalidatePath("/admin/questions");
    const made = newTopics.length > 0 ? ` Created ${newTopics.length} new topic(s).` : "";
    const skipped = result.duplicates > 0 ? ` Skipped ${result.duplicates} duplicate(s).` : "";
    return { message: `Imported ${result.imported} new question(s).${made}${skipped}` };
  }

  const { data: dupData, error: dupError } = await supabase.rpc("find_duplicates", {
    p_rows: resolved.map((r) => ({ text: r.text })),
  });
  if (dupError) return { error: "Could not check for duplicates." };

  // resolved[i] is parsed.rows[i]: no row was dropped, because problems is empty.
  const lineOf = (rowIndex: number) => parsed.rows[rowIndex - 1].line;
  const dups = (dupData as DuplicateRow[]).map((d) => ({
    line: lineOf(d.row_index),
    text: resolved[d.row_index - 1].text,
    where: describeDuplicate(d, lineOf),
  }));

  return {
    preview: {
      fileName,
      totalRows: resolved.length,
      newCount: resolved.length - dups.length,
      newTopics,
      newGroups: groupNewTopics(newTopics),
      duplicates: dups.slice(0, MAX_LISTED),
      moreDuplicates: Math.max(0, dups.length - MAX_LISTED),
    },
  };
}

type Db = Awaited<ReturnType<typeof createServerSupabase>>;

/** Creates the subjects and topics the file names that do not exist yet; returns every topic id by name key. */
async function createMissingTopics(supabase: Db, subjects: SubjectRef[], newTopics: NewTopic[]) {
  const topicIds = new Map<string, string>();
  if (newTopics.length === 0) return { topicIds };
  const subjectIds = new Map(subjects.map((s) => [subjectKey(s.subject), s.subjectId]));
  for (const t of newTopics) {
    let subjectId = subjectIds.get(subjectKey(t.subject));
    if (!subjectId) {
      const { data, error } = await supabase.from("subjects").insert({ name: t.subject }).select("id").single();
      if (error || !data) return { error: `Could not create the subject "${t.subject}". Nothing was imported.` };
      subjectId = data.id as string;
      subjectIds.set(subjectKey(t.subject), subjectId);
    }
    const { data, error } = await supabase.from("topics").insert({ subject_id: subjectId, name: t.topic }).select("id").single();
    if (error || !data) return { error: `Could not create the topic "${t.topic}". Nothing was imported.` };
    topicIds.set(topicKey(t.subject, t.topic), data.id as string);
  }
  revalidatePath("/admin/subjects");
  return { topicIds };
}

function groupNewTopics(newTopics: NewTopic[]) {
  const groups = new Map<string, { subject: string; isNewSubject: boolean; topics: string[] }>();
  for (const t of newTopics) {
    const g = groups.get(subjectKey(t.subject)) ?? { subject: t.subject, isNewSubject: false, topics: [] };
    g.isNewSubject ||= t.newSubject;
    g.topics.push(t.topic);
    groups.set(subjectKey(t.subject), g);
  }
  return [...groups.values()];
}
