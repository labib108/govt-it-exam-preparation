import "server-only";
import { requireAdmin } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";

export const PAGE_SIZE = 25;

export type QuestionListItem = {
  id: string;
  text: string;
  is_active: boolean;
  topic_name: string;
  subject_name: string;
};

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
  topics: { name: string; subjects: { name: string } | null } | null;
};

export async function listQuestions(opts: { topicId?: string; search?: string; page?: number }) {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const page = Math.max(1, opts.page ?? 1);
  let query = supabase
    .from("questions")
    .select("id, text, is_active, topics(name, subjects(name))", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (opts.topicId) query = query.eq("topic_id", opts.topicId);
  if (opts.search) {
    const escaped = opts.search.replace(/[\\%_]/g, (c) => `\\${c}`);
    query = query.ilike("text", `%${escaped}%`);
  }
  const { data, count, error } = await query.overrideTypes<ListRow[], { merge: false }>();
  if (error) throw new Error("Could not load questions.");
  const rows: QuestionListItem[] = data.map((r) => ({
    id: r.id,
    text: r.text,
    is_active: r.is_active,
    topic_name: r.topics?.name ?? "",
    subject_name: r.topics?.subjects?.name ?? "",
  }));
  return { rows, total: count ?? 0, page, pageSize: PAGE_SIZE };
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
