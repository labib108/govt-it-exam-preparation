import "server-only";
import { requireUser } from "@/modules/identity";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { createServerSupabase } from "@/shared/supabase/server";
import { TEMPLATE_COLUMNS, type ExamTemplate } from "./templates";

const columns = TEMPLATE_COLUMNS;

/** Published exam templates, for any signed-in user (RLS also limits students to these). */
export async function listPublishedTemplates(): Promise<ExamTemplate[]> {
  await requireUser();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("exam_templates")
    .select(columns)
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Could not load exams.");
  return data as ExamTemplate[];
}

export async function getPublishedTemplate(id: string): Promise<ExamTemplate | null> {
  await requireUser();
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("exam_templates")
    .select(columns)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  return (data as ExamTemplate | null) ?? null;
}

const PAGE = 1000;

/**
 * Active question ids per subject, for building an attempt. Students cannot
 * read `questions`, so this uses the service role; it returns ids only, and
 * only after a login check.
 */
export async function listActiveQuestionIds(subjectIds: string[]): Promise<Record<string, string[]>> {
  await requireUser();
  const pools: Record<string, string[]> = Object.fromEntries(subjectIds.map((id) => [id, []]));
  if (subjectIds.length === 0) return pools;

  const svc = createAdminSupabase();
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await svc
      .from("questions")
      .select("id, topics!inner(subject_id)")
      .eq("is_active", true)
      .in("topics.subject_id", subjectIds)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load questions.");
    for (const row of data as unknown as { id: string; topics: { subject_id: string } }[]) {
      pools[row.topics.subject_id]?.push(row.id);
    }
    if (data.length < PAGE) break;
  }
  return pools;
}

export type StartOptions = {
  subjects: { id: string; name: string; questions: number }[];
  topics: { id: string; subject_id: string; name: string; questions: number }[];
  /** Every subject id -> name, including subjects with no questions yet. */
  subjectNames: Record<string, string>;
};

/**
 * Subjects and topics a student can choose when starting a topic-wise or
 * subject-wise exam, each with its active question count. Only those with
 * questions are listed. Counts need the service role (students cannot read
 * `questions`); it returns names and numbers only, after a login check.
 */
export async function listStartOptions(): Promise<StartOptions> {
  await requireUser();
  const svc = createAdminSupabase();
  const [subjects, topics] = await Promise.all([
    svc.from("subjects").select("id, name").order("sort_order").order("name"),
    svc.from("topics").select("id, subject_id, name").order("name"),
  ]);
  if (subjects.error || topics.error) throw new Error("Could not load topics.");

  const perTopic: Record<string, number> = {};
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await svc
      .from("questions")
      .select("id, topic_id")
      .eq("is_active", true)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load topics.");
    for (const row of data) perTopic[row.topic_id] = (perTopic[row.topic_id] ?? 0) + 1;
    if (data.length < PAGE) break;
  }
  const withCount = topics.data
    .map((t) => ({ ...t, questions: perTopic[t.id] ?? 0 }))
    .filter((t) => t.questions > 0);
  const perSubject: Record<string, number> = {};
  for (const t of withCount) perSubject[t.subject_id] = (perSubject[t.subject_id] ?? 0) + t.questions;
  return {
    subjects: subjects.data.map((s) => ({ ...s, questions: perSubject[s.id] ?? 0 })).filter((s) => s.questions > 0),
    topics: withCount,
    subjectNames: Object.fromEntries(subjects.data.map((s) => [s.id, s.name])),
  };
}

/** Which pools an attempt needs: by subject, by listed topics, or every topic of one subject. */
export type PoolSource =
  | { by: "subject"; ids: string[] }
  | { by: "topic"; ids: string[] }
  | { by: "subject-topics"; subjectId: string };

/**
 * Active question ids for building an attempt, grouped by subject (`subject`)
 * or by topic (`topic`, `subject-topics`). Same rules as `listActiveQuestionIds`:
 * service role, ids only, login checked first.
 */
export async function listPools(source: PoolSource): Promise<Record<string, string[]>> {
  if (source.by === "subject") return listActiveQuestionIds(source.ids);
  await requireUser();
  const pools: Record<string, string[]> = source.by === "topic" ? Object.fromEntries(source.ids.map((id) => [id, []])) : {};
  if (source.by === "topic" && source.ids.length === 0) return pools;

  const svc = createAdminSupabase();
  for (let from = 0; ; from += PAGE) {
    const base = svc.from("questions").select("id, topic_id, topics!inner(subject_id)").eq("is_active", true);
    const { data, error } = await (source.by === "topic"
      ? base.in("topic_id", source.ids)
      : base.eq("topics.subject_id", source.subjectId)
    )
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load questions.");
    for (const row of data as unknown as { id: string; topic_id: string }[]) {
      (pools[row.topic_id] ??= []).push(row.id);
    }
    if (data.length < PAGE) break;
  }
  return pools;
}
