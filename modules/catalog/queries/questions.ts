import "server-only";
import { getUserNames, requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export const PAGE_SIZE = 25;

export type QuestionListItem = {
  id: string;
  text: string;
  is_active: boolean;
  topic_name: string;
  subject_name: string;
  difficulty: number;
  created_at: string;
  updated_at: string;
  created_by_name: string | null;
};

export const QUESTION_SORTS = ["created_at", "updated_at", "text", "difficulty", "is_active"] as const;

export type QuestionDetail = {
  id: string;
  topic_id: string;
  text: string;
  explanation: string;
  difficulty: number;
  source: string | null;
  exam_tag: string | null;
  is_active: boolean;
  options: { label: string; text: string; is_correct: boolean }[];
};

type ListRow = {
  id: string;
  text: string;
  is_active: boolean;
  difficulty: number;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  topics: { name: string; subjects: { name: string } | null } | null;
};

export async function listQuestions(opts: {
  topicId?: string;
  subjectId?: string;
  difficulty?: number;
  search?: string;
  page?: number;
  pageSize?: number;
  sort?: (typeof QUESTION_SORTS)[number];
  dir?: "asc" | "desc";
}) {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = opts.pageSize ?? PAGE_SIZE;
  let query = supabase
    .from("questions")
    .select("id, text, is_active, difficulty, created_at, updated_at, created_by, topics!inner(name, subject_id, subjects(name))", { count: "exact" })
    .order(opts.sort ?? "created_at", { ascending: (opts.dir ?? "desc") === "asc" })
    .order("id")
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (opts.topicId) query = query.eq("topic_id", opts.topicId);
  if (opts.subjectId) query = query.eq("topics.subject_id", opts.subjectId);
  if (opts.difficulty) query = query.eq("difficulty", opts.difficulty);
  if (opts.search) {
    const escaped = opts.search.replace(/[\\%_]/g, (c) => `\\${c}`);
    query = query.ilike("text", `%${escaped}%`);
  }
  const { data, count, error } = await query.overrideTypes<ListRow[], { merge: false }>();
  if (error) throw new Error("Could not load questions.");
  const names = await getUserNames(data.map((r) => r.created_by));
  const rows: QuestionListItem[] = data.map((r) => ({
    id: r.id,
    text: r.text,
    is_active: r.is_active,
    difficulty: r.difficulty,
    created_at: r.created_at,
    updated_at: r.updated_at,
    created_by_name: r.created_by ? (names.get(r.created_by) ?? null) : null,
    topic_name: r.topics?.name ?? "",
    subject_name: r.topics?.subjects?.name ?? "",
  }));
  return { rows, total: count ?? 0, page, pageSize };
}

export async function getQuestion(id: string): Promise<QuestionDetail | null> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("questions")
    .select("id, topic_id, text, explanation, difficulty, source, exam_tag, is_active, options(label, text, is_correct)")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  const options = [...data.options].sort((a, b) => a.label.localeCompare(b.label));
  return { ...data, options };
}
