import "server-only";
import { z } from "zod";
import { requireAdmin } from "@/modules/identity";
import { isQuestionBankName } from "../domain/question-bank";
import { createAdminSupabase } from "@/shared/supabase/admin";
import { createServerSupabase } from "@/shared/supabase/server";

export type Notice = {
  id: string;
  title: string;
  slug: string;
  body: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  created_by: string | null;
};

const columns = "id, title, slug, body, is_published, created_at, updated_at, created_by";

export async function listNotices(): Promise<Notice[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("notices").select(columns).order("created_at", { ascending: false });
  if (error) throw new Error("Could not load notices.");
  return data;
}

export async function getNotice(id: string): Promise<Notice | null> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("notices").select(columns).eq("id", id).maybeSingle();
  return data;
}

export type PublicNotice = Pick<Notice, "title" | "slug" | "body" | "created_at">;

/**
 * Public pages (no login). Published rows only, read on the server with the
 * service role because logged-out visitors have no table access. Never takes
 * a filter from the caller other than the slug.
 */
export async function listPublishedNotices(): Promise<PublicNotice[]> {
  const { data, error } = await createAdminSupabase()
    .from("notices")
    .select("title, slug, body, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error("Could not load notices.");
  return data;
}

export async function getPublishedNotice(slug: string): Promise<PublicNotice | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return null;
  const { data } = await createAdminSupabase()
    .from("notices")
    .select("title, slug, body, created_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data;
}

export type SyllabusSubject = { id: string; name: string; topics: { id: string; name: string }[] };

/** Public syllabus: subject and topic names only, no questions. */
export async function listSyllabus(): Promise<SyllabusSubject[]> {
  const { data, error } = await createAdminSupabase()
    .from("subjects")
    .select("id, name, topics(id, name)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error("Could not load the syllabus.");
  return (data as unknown as SyllabusSubject[]).map((s) => ({
    ...s,
    topics: [...s.topics].sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

export type QuestionBankExam = { id: string; name: string };

/**
 * Public Question Bank page: the topic names of the "Question Bank" subject
 * (each topic is one exam name). Names only, never questions.
 */
export async function listQuestionBankExams(): Promise<QuestionBankExam[]> {
  const subjects = await listSyllabus();
  return subjects.filter((s) => isQuestionBankName(s.name)).flatMap((s) => s.topics);
}
