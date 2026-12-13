import "server-only";
import { createAdminSupabase } from "@/shared/supabase/admin";

export type QuestionDetail = {
  id: string;
  text: string;
  explanation: string;
  topicId: string;
  topicName: string;
  subjectId: string;
  subjectName: string;
  options: { id: string; label: string; text: string; isCorrect: boolean }[];
};

const CHUNK = 100;

/**
 * Questions with their topic, subject, options and the correct flag, by id.
 * Service role, and it includes `is_correct`: the CALLER must already have
 * checked that the user owns a finished attempt that contains these ids (the
 * exam module does this). Never call it with ids taken from client input.
 */
export async function getQuestionDetails(ids: string[]): Promise<Map<string, QuestionDetail>> {
  const svc = createAdminSupabase();
  const out = new Map<string, QuestionDetail>();
  for (let i = 0; i < ids.length; i += CHUNK) {
    const { data, error } = await svc
      .from("questions")
      .select("id, text, explanation, topic_id, topics(name, subject_id, subjects(name)), options(id, label, text, is_correct)")
      .in("id", ids.slice(i, i + CHUNK));
    if (error) throw new Error("Could not load questions.");
    for (const q of data as unknown as {
      id: string;
      text: string;
      explanation: string;
      topic_id: string;
      topics: { name: string; subject_id: string; subjects: { name: string } };
      options: { id: string; label: string; text: string; is_correct: boolean }[];
    }[]) {
      out.set(q.id, {
        id: q.id,
        text: q.text,
        explanation: q.explanation,
        topicId: q.topic_id,
        topicName: q.topics.name,
        subjectId: q.topics.subject_id,
        subjectName: q.topics.subjects.name,
        options: [...q.options]
          .sort((a, b) => a.label.localeCompare(b.label))
          .map((o) => ({ id: o.id, label: o.label, text: o.text, isCorrect: o.is_correct })),
      });
    }
  }
  return out;
}
