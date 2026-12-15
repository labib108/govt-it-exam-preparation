import "server-only";
import { listPublishedTemplates, listStartOptions, type ExamTemplate, type StartOptions } from "@/modules/catalog";
import { requireUser } from "@/modules/identity";
import { createServerSupabase } from "@/shared/supabase/server";
import { expireOverdueAttempts } from "./expire";

export type AttemptSummary = {
  id: string;
  template_id: string;
  template_name: string;
  status: "running" | "submitted" | "auto_submitted";
  started_at: string;
  ends_at: string;
};

export type ExamListing = {
  templates: ExamTemplate[];
  /** template id -> running attempt id */
  running: Record<string, string>;
  attempts: AttemptSummary[];
  /** Topics and subjects a student can pick when starting a topic-wise or subject-wise exam. */
  options: StartOptions;
};

/** Exams the user can start, plus their attempts. Overdue attempts are auto-submitted first. */
export async function listExams(): Promise<ExamListing> {
  const identity = await requireUser();
  await expireOverdueAttempts(identity.id);
  const [templates, options] = await Promise.all([listPublishedTemplates(), listStartOptions()]);
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("attempts")
    .select("id, template_id, status, started_at, ends_at, exam_templates(name)")
    .eq("user_id", identity.id)
    .order("started_at", { ascending: false });
  if (error) throw new Error("Could not load attempts.");
  const attempts = (data as unknown as (Omit<AttemptSummary, "template_name"> & {
    exam_templates: { name: string } | null;
  })[]).map(({ exam_templates, ...a }) => ({ ...a, template_name: exam_templates?.name ?? "Exam" }));
  const running: Record<string, string> = {};
  for (const a of attempts) if (a.status === "running") running[a.template_id] = a.id;
  return { templates, running, attempts, options };
}

export type ExamQuestion = {
  id: string;
  position: number;
  text: string;
  options: { id: string; label: string; text: string }[];
};

export type ExamView =
  | {
      state: "running";
      attemptId: string;
      templateName: string;
      endsAt: string;
      /** server clock at load, epoch ms; the browser derives its offset from this */
      serverNow: number;
      questions: ExamQuestion[];
      /** question id -> chosen option id */
      answers: Record<string, string>;
    }
  | { state: "finished"; attemptId: string };

/**
 * Everything the exam screen needs, with no `is_correct` or explanation (the
 * `attempt_question_options` view does not carry them). Same set, order and
 * saved answers on every call, so a refresh resumes. An overdue attempt is
 * auto-submitted and reported as finished. Null if the attempt is not the user's.
 */
export async function getExamView(attemptId: string): Promise<ExamView | null> {
  const identity = await requireUser();
  await expireOverdueAttempts(identity.id);
  const supabase = await createServerSupabase();

  const { data: attempt } = await supabase
    .from("attempts")
    .select("id, status, ends_at, exam_templates(name)")
    .eq("id", attemptId)
    .eq("user_id", identity.id) // RLS already limits this; the explicit check is defense in depth
    .maybeSingle();
  if (!attempt) return null;
  if (attempt.status !== "running") return { state: "finished", attemptId };

  const [rows, saved] = await Promise.all([
    supabase
      .from("attempt_question_options")
      .select("position, question_id, question_text, option_id, option_label, option_text")
      .eq("attempt_id", attemptId)
      .order("position")
      .order("option_label"),
    supabase.from("answers").select("question_id, chosen_option_id").eq("attempt_id", attemptId),
  ]);
  if (rows.error || saved.error) throw new Error("Could not load the exam.");

  const byQuestion = new Map<string, ExamQuestion>();
  for (const r of rows.data) {
    let q = byQuestion.get(r.question_id);
    if (!q) {
      q = { id: r.question_id, position: r.position, text: r.question_text, options: [] };
      byQuestion.set(r.question_id, q);
    }
    q.options.push({ id: r.option_id, label: r.option_label, text: r.option_text });
  }
  const answers: Record<string, string> = {};
  for (const a of saved.data) if (a.chosen_option_id) answers[a.question_id] = a.chosen_option_id;

  const template = attempt.exam_templates as unknown as { name: string } | null;
  return {
    state: "running",
    attemptId,
    templateName: template?.name ?? "Exam",
    endsAt: attempt.ends_at,
    serverNow: Date.now(),
    questions: [...byQuestion.values()].sort((a, b) => a.position - b.position),
    answers,
  };
}
