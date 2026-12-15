import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

const url = () => process.env.TEST_SUPABASE_URL!;
const anonKey = () => process.env.TEST_SUPABASE_ANON_KEY!;
const serviceKey = () => process.env.TEST_SUPABASE_SERVICE_ROLE_KEY!;

const opts = { auth: { persistSession: false, autoRefreshToken: false } };

/** Service-role client: bypasses RLS. Test setup only. */
export const admin = (): SupabaseClient => createClient(url(), serviceKey(), opts);

/** Anonymous (logged-out) client. */
export const anon = (): SupabaseClient => createClient(url(), anonKey(), opts);

export type TestUser = { id: string; email: string; client: SupabaseClient };

/** Creates an auth user (profile row comes from the signup trigger) and signs in. */
export async function createUser(
  role: "student" | "admin" = "student",
  plan: "free" | "paid" = "free",
): Promise<TestUser> {
  const svc = admin();
  const email = `${randomUUID()}@test.local`;
  const password = "test-password-123";
  const { data, error } = await svc.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: "Test User" },
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  if (role !== "student" || plan !== "free") {
    const { error: e } = await svc.from("profiles").update({ role, plan }).eq("id", data.user.id);
    if (e) throw e;
  }
  const client = anon();
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { id: data.user.id, email, client };
}

export async function deleteUser(id: string) {
  await admin().auth.admin.deleteUser(id);
}

/** One subject/topic/question with options A-D (B correct). Service role. */
export async function seedQuestion() {
  const svc = admin();
  const tag = randomUUID().slice(0, 8);
  const subject = await svc.from("subjects").insert({ name: `Subject ${tag}` }).select().single();
  if (subject.error) throw subject.error;
  const topic = await svc
    .from("topics")
    .insert({ subject_id: subject.data.id, name: `Topic ${tag}` })
    .select()
    .single();
  if (topic.error) throw topic.error;
  const question = await svc
    .from("questions")
    .insert({ topic_id: topic.data.id, text: `Question ${tag}`, explanation: "because" })
    .select()
    .single();
  if (question.error) throw question.error;
  const options = await svc
    .from("options")
    .insert(
      ["A", "B", "C", "D"].map((label) => ({
        question_id: question.data.id,
        label,
        text: `Option ${label}`,
        is_correct: label === "B",
      })),
    )
    .select();
  if (options.error) throw options.error;
  return {
    subjectId: subject.data.id as string,
    topicId: topic.data.id as string,
    questionId: question.data.id as string,
    optionIds: Object.fromEntries(options.data.map((o) => [o.label, o.id as string])) as Record<
      "A" | "B" | "C" | "D",
      string
    >,
  };
}

export async function seedTemplate(subjectId: string, isPublished = true) {
  const { data, error } = await admin()
    .from("exam_templates")
    .insert({
      name: `Template ${randomUUID().slice(0, 8)}`,
      duration_minutes: 60,
      total_questions: 1,
      subject_mix: { [subjectId]: 1 },
      is_published: isPublished,
    })
    .select()
    .single();
  if (error) throw error;
  return data.id as string;
}

/** Attempt with one frozen question. Service role (clients cannot insert attempts). */
export async function seedAttempt(opts: {
  userId: string;
  templateId: string;
  questionId: string;
  status?: "running" | "submitted" | "auto_submitted";
  endsInMs?: number;
}) {
  const svc = admin();
  const endsAt = new Date(Date.now() + (opts.endsInMs ?? 60 * 60 * 1000));
  const startedAt = new Date(Math.min(Date.now() - 1000, endsAt.getTime() - 1000));
  const attempt = await svc
    .from("attempts")
    .insert({
      user_id: opts.userId,
      template_id: opts.templateId,
      started_at: startedAt.toISOString(),
      ends_at: endsAt.toISOString(),
      status: opts.status ?? "running",
    })
    .select()
    .single();
  if (attempt.error) throw attempt.error;
  const aq = await svc
    .from("attempt_questions")
    .insert({ attempt_id: attempt.data.id, question_id: opts.questionId, position: 1 });
  if (aq.error) throw aq.error;
  return attempt.data.id as string;
}

/** Adds `count` active questions (options A-D, B correct) to a topic. Service role. */
export async function seedQuestions(topicId: string, count: number) {
  const svc = admin();
  const tag = randomUUID().slice(0, 8);
  const questions = await svc
    .from("questions")
    .insert(Array.from({ length: count }, (_, i) => ({ topic_id: topicId, text: `Bulk ${tag} ${i}` })))
    .select("id");
  if (questions.error) throw questions.error;
  const options = await svc.from("options").insert(
    questions.data.flatMap((q) =>
      ["A", "B", "C", "D"].map((label) => ({
        question_id: q.id,
        label,
        text: `Option ${label}`,
        is_correct: label === "B",
      })),
    ),
  );
  if (options.error) throw options.error;
  return questions.data.map((q) => q.id as string);
}

export async function seedMixTemplate(opts: {
  mix: Record<string, number>;
  requiredPlan?: "free" | "paid";
  isPublished?: boolean;
  durationMinutes?: number;
}) {
  const { data, error } = await admin()
    .from("exam_templates")
    .insert({
      name: `Mix ${randomUUID().slice(0, 8)}`,
      duration_minutes: opts.durationMinutes ?? 60,
      total_questions: Object.values(opts.mix).reduce((a, b) => a + b, 0),
      subject_mix: opts.mix,
      required_plan: opts.requiredPlan ?? "free",
      is_published: opts.isPublished ?? true,
    })
    .select()
    .single();
  if (error) throw error;
  return data.id as string;
}

/** Template of a given kind (service role). `total` is the stored total_questions. */
export async function seedKindTemplate(opts: {
  kind: "topic_wise" | "subject_random" | "subject_custom";
  config: Record<string, unknown>;
  total: number;
  isPublished?: boolean;
}) {
  const { data, error } = await admin()
    .from("exam_templates")
    .insert({
      name: `Kind ${randomUUID().slice(0, 8)}`,
      duration_minutes: 15,
      total_questions: opts.total,
      kind: opts.kind,
      config: opts.config,
      is_published: opts.isPublished ?? true,
    })
    .select()
    .single();
  if (error) throw error;
  return data.id as string;
}
