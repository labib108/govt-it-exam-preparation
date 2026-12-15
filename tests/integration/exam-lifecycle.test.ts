import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  admin,
  anon,
  createUser,
  deleteUser,
  seedAttempt,
  seedKindTemplate,
  seedMixTemplate,
  seedQuestion,
  seedQuestions,
  type TestUser,
} from "./helpers";
import { session } from "./mock-session";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("@/shared/supabase/server", async () => {
  const { session } = await import("./mock-session");
  return { createServerSupabase: async () => session.client };
});
vi.mock("@/shared/supabase/admin", async () => {
  const { admin } = await import("./helpers");
  return { createAdminSupabase: () => admin() };
});

const exam = await import("@/modules/exam");
const { POST } = await import("../../app/api/exam/[attemptId]/leave/route");

let alice: TestUser;
let bob: TestUser;
let paid: TestUser;
let a: Awaited<ReturnType<typeof seedQuestion>>;
let b: Awaited<ReturnType<typeof seedQuestion>>;
let mixTemplate: string;
const templates: string[] = [];

const as = (u: TestUser) => {
  session.client = u.client;
};
const start = async (u: TestUser, templateId: string, choice: { topicId?: string; subjectId?: string } = {}) => {
  as(u);
  return exam.startAttempt(templateId, choice);
};
const freshTemplate = async () => {
  const t = await seedMixTemplate({ mix: { [a.subjectId]: 1 } });
  templates.push(t);
  return t;
};
const attemptId = (r: Awaited<ReturnType<typeof exam.startAttempt>>) => {
  if ("error" in r) throw new Error(r.error);
  return r.attemptId;
};

beforeAll(async () => {
  [alice, bob, paid] = await Promise.all([createUser(), createUser(), createUser("student", "paid")]);
  [a, b] = [await seedQuestion(), await seedQuestion()];
  await seedQuestions(a.topicId, 5); // subject a: 6 questions
  await seedQuestions(b.topicId, 3); // subject b: 4 questions
  mixTemplate = await seedMixTemplate({ mix: { [a.subjectId]: 4, [b.subjectId]: 2 } });
  templates.push(mixTemplate);
});

afterAll(async () => {
  const svc = admin();
  await svc.from("attempts").delete().in("user_id", [alice.id, bob.id, paid.id]);
  await svc.from("exam_templates").delete().in("id", templates);
  await Promise.all([alice, bob, paid].map((u) => deleteUser(u.id)));
});

describe("starting an attempt", () => {
  it("freezes questions that follow the subject mix", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    const { data } = await admin()
      .from("attempt_questions")
      .select("position, questions(topics(subject_id))")
      .eq("attempt_id", id)
      .order("position");
    const subjects = (data as unknown as { questions: { topics: { subject_id: string } } }[]).map(
      (r) => r.questions.topics.subject_id,
    );
    expect(subjects).toHaveLength(6);
    expect(subjects.filter((s) => s === a.subjectId)).toHaveLength(4);
    expect(subjects.filter((s) => s === b.subjectId)).toHaveLength(2);
    expect(data!.map((r) => r.position)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("sets ends_at from the server clock and the template duration", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    const { data } = await admin().from("attempts").select("started_at, ends_at, status").eq("id", id).single();
    const minutes = (new Date(data!.ends_at).getTime() - new Date(data!.started_at).getTime()) / 60_000;
    expect(minutes).toBe(60);
    expect(data!.status).toBe("running");
    expect(Math.abs(new Date(data!.started_at).getTime() - Date.now())).toBeLessThan(10_000);
  });

  it("resumes the running attempt instead of creating another", async () => {
    const first = attemptId(await start(bob, mixTemplate));
    const second = attemptId(await start(bob, mixTemplate));
    expect(second).toBe(first);
    const { count } = await admin()
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", bob.id)
      .eq("template_id", mixTemplate);
    expect(count).toBe(1);
  });

  it("gives parallel starts the same attempt", async () => {
    const u = await createUser();
    as(u);
    const results = await Promise.all([1, 2, 3, 4].map(() => exam.startAttempt(mixTemplate)));
    const ids = new Set(results.map(attemptId));
    expect(ids.size).toBe(1);
    const { count } = await admin()
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", u.id);
    expect(count).toBe(1);
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("refuses a second running attempt for the same template at the database", async () => {
    const u = await createUser();
    await seedAttempt({ userId: u.id, templateId: mixTemplate, questionId: a.questionId });
    await expect(seedAttempt({ userId: u.id, templateId: mixTemplate, questionId: a.questionId })).rejects.toMatchObject({
      code: "23505",
    });
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("fails clearly when a subject is short and creates no attempt", async () => {
    const short = await seedMixTemplate({ mix: { [a.subjectId]: 4, [b.subjectId]: 50 } });
    templates.push(short);
    const result = await start(alice, short);
    expect(result).toEqual({ error: expect.stringMatching(/not have enough questions/) });
    const { count } = await admin()
      .from("attempts")
      .select("id", { count: "exact", head: true })
      .eq("template_id", short);
    expect(count).toBe(0);
  });

  it("does not start a paid template for a free user, but does for a paid user", async () => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 2 }, requiredPlan: "paid" });
    templates.push(t);
    expect(await start(alice, t)).toEqual({ error: "Your plan does not include this exam." });
    expect("attemptId" in (await start(paid, t))).toBe(true);
  });

  it("does not start an unpublished template", async () => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 2 }, isPublished: false });
    templates.push(t);
    expect(await start(alice, t)).toEqual({ error: "Exam not found." });
  });

  it("skips inactive questions", async () => {
    const only = await seedQuestion();
    const [extra] = await seedQuestions(only.topicId, 1);
    await admin().from("questions").update({ is_active: false }).in("id", [extra, only.questionId]);
    const t = await seedMixTemplate({ mix: { [only.subjectId]: 1 } });
    templates.push(t);
    expect(await start(alice, t)).toEqual({ error: expect.stringMatching(/enough questions/) });
  });
});

describe("starting by template kind", () => {
  // subject a: topic a.topicId (6 questions) + a second topic (4 questions)
  let secondTopic: string;
  const countBy = async (attempt: string) => {
    const { data } = await admin()
      .from("attempt_questions")
      .select("questions(topic_id)")
      .eq("attempt_id", attempt);
    const counts: Record<string, number> = {};
    for (const r of data as unknown as { questions: { topic_id: string } }[]) {
      counts[r.questions.topic_id] = (counts[r.questions.topic_id] ?? 0) + 1;
    }
    return counts;
  };

  beforeAll(async () => {
    const topic = await admin()
      .from("topics")
      .insert({ subject_id: a.subjectId, name: `Second ${Math.random().toString(36).slice(2, 8)}` })
      .select("id")
      .single();
    secondTopic = topic.data?.id as string;
    await seedQuestions(secondTopic, 4);
  });

  it("topic-wise takes every question from the one topic", async () => {
    const t = await seedKindTemplate({ kind: "topic_wise", config: {}, total: 5 });
    templates.push(t);
    const counts = await countBy(attemptId(await start(alice, t, { topicId: a.topicId })));
    expect(counts).toEqual({ [a.topicId]: 5 });
  });

  it("topic-wise fails clearly when the topic is short", async () => {
    const t = await seedKindTemplate({ kind: "topic_wise", config: {}, total: 9 });
    templates.push(t);
    expect(await start(alice, t, { topicId: a.topicId })).toEqual({
      error: expect.stringMatching(/not have enough questions/),
    });
  });

  it("topic-wise asks the student to choose a topic", async () => {
    const t = await seedKindTemplate({ kind: "topic_wise", config: {}, total: 5 });
    templates.push(t);
    expect(await start(alice, t)).toEqual({ error: "Choose a topic to start this exam." });
  });

  it("subject-random asks the student to choose a subject", async () => {
    const t = await seedKindTemplate({ kind: "subject_random", config: {}, total: 5 });
    templates.push(t);
    expect(await start(alice, t)).toEqual({ error: "Choose a subject to start this exam." });
  });

  it("subject-custom follows the per-topic counts", async () => {
    const t = await seedKindTemplate({
      kind: "subject_custom",
      config: { subject_id: a.subjectId, topic_counts: { [a.topicId]: 2, [secondTopic]: 3 } },
      total: 5,
    });
    templates.push(t);
    const counts = await countBy(attemptId(await start(alice, t)));
    expect(counts).toEqual({ [a.topicId]: 2, [secondTopic]: 3 });
  });

  it("subject-random returns the total from the subject's topics, with each topic present", async () => {
    const t = await seedKindTemplate({ kind: "subject_random", config: {}, total: 7 });
    templates.push(t);
    const counts = await countBy(attemptId(await start(alice, t, { subjectId: a.subjectId })));
    expect(Object.values(counts).reduce((x, y) => x + y, 0)).toBe(7);
    expect(Object.keys(counts).sort()).toEqual([a.topicId, secondTopic].sort());
  });

  it("subject-random fails clearly when the subject is short", async () => {
    const t = await seedKindTemplate({ kind: "subject_random", config: {}, total: 40 });
    templates.push(t);
    expect(await start(alice, t, { subjectId: a.subjectId })).toEqual({
      error: expect.stringMatching(/not have enough questions/),
    });
  });

  it("skips inactive questions when drawing from a topic", async () => {
    const only = await seedQuestion();
    await seedQuestions(only.topicId, 2);
    const [extra] = await seedQuestions(only.topicId, 1);
    await admin().from("questions").update({ is_active: false }).eq("id", extra);
    const t = await seedKindTemplate({ kind: "topic_wise", config: {}, total: 4 });
    templates.push(t);
    expect(await start(alice, t, { topicId: only.topicId })).toEqual({
      error: expect.stringMatching(/enough questions/),
    });
  });
});

describe("resuming and the student view", () => {
  it("returns the same set, order and saved answers after a refresh, even if the bank changes", async () => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 3 } });
    templates.push(t);
    const id = attemptId(await start(paid, t));
    as(paid);
    const first = await exam.getExamView(id);
    if (first?.state !== "running") throw new Error("expected running");
    const q = first.questions[1];
    expect(await exam.saveAnswer({ attemptId: id, questionId: q.id, optionId: q.options[2].id })).toEqual({ ok: true });

    await seedQuestions(a.topicId, 5); // bank changes after the start
    const second = await exam.getExamView(id);
    if (second?.state !== "running") throw new Error("expected running");
    expect(second.questions.map((x) => x.id)).toEqual(first.questions.map((x) => x.id));
    expect(second.answers).toEqual({ [q.id]: q.options[2].id });
    expect(second.endsAt).toBe(first.endsAt);
  });

  it("never carries is_correct or the explanation", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    as(alice);
    const view = await exam.getExamView(id);
    const json = JSON.stringify(view);
    expect(json).not.toMatch(/is_correct|isCorrect|explanation|because/);
    if (view?.state !== "running") throw new Error("expected running");
    expect(view.questions.every((q) => q.options.length === 4)).toBe(true);
  });

  it("does not show another user's attempt", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    as(bob);
    expect(await exam.getExamView(id)).toBeNull();
  });
});

describe("saving answers", () => {
  let id: string;
  let questionId: string;
  let optionIds: string[];

  beforeAll(async () => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 2 } });
    templates.push(t);
    id = attemptId(await start(alice, t));
    as(alice);
    const v = await exam.getExamView(id);
    if (v?.state !== "running") throw new Error("expected running");
    questionId = v.questions[0].id;
    optionIds = v.questions[0].options.map((o) => o.id);
  });

  it("last write wins", async () => {
    as(alice);
    await exam.saveAnswer({ attemptId: id, questionId, optionId: optionIds[0] });
    await exam.saveAnswer({ attemptId: id, questionId, optionId: optionIds[3] });
    const { data } = await admin().from("answers").select("chosen_option_id").eq("attempt_id", id);
    expect(data).toEqual([{ chosen_option_id: optionIds[3] }]);
  });

  it("can clear an answer", async () => {
    as(alice);
    expect(await exam.saveAnswer({ attemptId: id, questionId, optionId: null })).toEqual({ ok: true });
  });

  it("rejects another user's attempt", async () => {
    as(bob);
    expect(await exam.saveAnswer({ attemptId: id, questionId, optionId: optionIds[0] })).toEqual({
      ok: false,
      error: "Attempt not found.",
    });
  });

  it("rejects a question that is not in the attempt", async () => {
    as(alice);
    const result = await exam.saveAnswer({ attemptId: id, questionId: b.questionId, optionId: b.optionIds.A });
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(/not part of this exam/) });
  });

  it("rejects an option that belongs to another question", async () => {
    as(alice);
    const result = await exam.saveAnswer({ attemptId: id, questionId, optionId: b.optionIds.A });
    expect(result).toMatchObject({ ok: false, error: expect.stringMatching(/not part of this exam/) });
  });

  it("rejects bad input", async () => {
    as(alice);
    expect(await exam.saveAnswer({ attemptId: "nope", questionId, optionId: null })).toMatchObject({ ok: false });
  });

  it("rejects an answer after ends_at and auto-submits the attempt", async () => {
    const late = await seedAttempt({
      userId: alice.id,
      templateId: await freshTemplate(),
      questionId: a.questionId,
      endsInMs: -5_000,
    });
    as(alice);
    const result = await exam.saveAnswer({ attemptId: late, questionId: a.questionId, optionId: a.optionIds.A });
    expect(result).toMatchObject({ ok: false, ended: true });
    const { data: answers } = await admin().from("answers").select("id").eq("attempt_id", late);
    expect(answers).toEqual([]);
    const { data } = await admin().from("attempts").select("status").eq("id", late).single();
    expect(data!.status).toBe("auto_submitted");
  });

  it("rejects an answer to a submitted attempt", async () => {
    const done = await seedAttempt({
      userId: alice.id,
      templateId: mixTemplate,
      questionId: a.questionId,
      status: "submitted",
    });
    as(alice);
    expect(await exam.saveAnswer({ attemptId: done, questionId: a.questionId, optionId: a.optionIds.A })).toMatchObject({
      ok: false,
      ended: true,
    });
  });
});

describe("auto-submit of expired attempts", () => {
  it("happens when the attempt is opened", async () => {
    const u = await createUser();
    const old = await seedAttempt({ userId: u.id, templateId: mixTemplate, questionId: a.questionId, endsInMs: -60_000 });
    as(u);
    expect(await exam.getExamView(old)).toEqual({ state: "finished", attemptId: old });
    const { data } = await admin().from("attempts").select("status, submitted_at, ends_at").eq("id", old).single();
    expect(data!.status).toBe("auto_submitted");
    expect(data!.submitted_at).toBe(data!.ends_at);
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("happens when exams are listed, and the exam can then be started again", async () => {
    const u = await createUser();
    const old = await seedAttempt({ userId: u.id, templateId: mixTemplate, questionId: a.questionId, endsInMs: -60_000 });
    as(u);
    const listing = await exam.listExams();
    expect(listing.attempts.find((x) => x.id === old)?.status).toBe("auto_submitted");
    expect(listing.running[mixTemplate]).toBeUndefined();
    const fresh = attemptId(await exam.startAttempt(mixTemplate));
    expect(fresh).not.toBe(old);
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("leaves a running attempt alone", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    as(alice);
    await exam.getExamView(id);
    const { data } = await admin().from("attempts").select("status").eq("id", id).single();
    expect(data!.status).toBe("running");
  });
});

describe("submitting", () => {
  it("finishes the attempt, and a second submit changes nothing", async () => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 1 } });
    templates.push(t);
    const id = attemptId(await start(bob, t));
    as(bob);
    expect(await exam.submitAttempt(id)).toEqual({ ok: true });
    const first = (await admin().from("attempts").select("status, submitted_at").eq("id", id).single()).data!;
    expect(first.status).toBe("submitted");
    expect(await exam.submitAttempt(id)).toEqual({ ok: true });
    const second = (await admin().from("attempts").select("status, submitted_at").eq("id", id).single()).data!;
    expect(second).toEqual(first);
    expect(await exam.getExamView(id)).toEqual({ state: "finished", attemptId: id });
  });

  it("marks a late submit as auto_submitted", async () => {
    const late = await seedAttempt({ userId: bob.id, templateId: await freshTemplate(), questionId: a.questionId, endsInMs: -5_000 });
    as(bob);
    await exam.submitAttempt(late);
    const { data } = await admin().from("attempts").select("status").eq("id", late).single();
    expect(data!.status).toBe("auto_submitted");
  });

  it("cannot submit another user's attempt", async () => {
    const id = attemptId(await start(alice, mixTemplate));
    as(bob);
    expect(await exam.submitAttempt(id)).toEqual({ ok: false, error: "Attempt not found." });
    const { data } = await admin().from("attempts").select("status").eq("id", id).single();
    expect(data!.status).toBe("running");
  });
});

describe("logged-out callers", () => {
  it("cannot start, answer, submit or open an attempt", async () => {
    session.client = anon();
    const id = "00000000-0000-4000-8000-000000000000";
    const q = id;
    await expect(exam.startAttempt(mixTemplate)).rejects.toThrow("REDIRECT:/login");
    await expect(exam.saveAnswer({ attemptId: id, questionId: q, optionId: null })).rejects.toThrow("REDIRECT:/login");
    await expect(exam.submitAttempt(id)).rejects.toThrow("REDIRECT:/login");
    await expect(exam.getExamView(id)).rejects.toThrow("REDIRECT:/login");
    await expect(exam.listExams()).rejects.toThrow("REDIRECT:/login");
  });
});

describe("leaving the exam page", () => {
  const status = async (id: string) =>
    (await admin().from("attempts").select("status").eq("id", id).single()).data!.status;
  const open = async (u: TestUser) => {
    const t = await seedMixTemplate({ mix: { [a.subjectId]: 2 } });
    templates.push(t);
    const id = attemptId(await start(u, t));
    const view = await exam.getExamView(id);
    if (view?.state !== "running") throw new Error("expected running");
    return { id, view };
  };

  it("submits even when no question is answered (leaving ends the exam)", async () => {
    const u = await createUser();
    const { id } = await open(u);
    expect(await exam.leaveAttempt(id, { pending: [] })).toEqual({ submitted: true });
    expect(await status(id)).toBe("submitted");
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("submits the attempt when a saved answer exists", async () => {
    const u = await createUser();
    const { id, view } = await open(u);
    await exam.saveAnswer({ attemptId: id, questionId: view.questions[0].id, optionId: view.questions[0].options[0].id });
    expect(await exam.leaveAttempt(id, {})).toEqual({ submitted: true });
    expect(await status(id)).toBe("submitted");
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("saves answers still pending in the browser, then submits", async () => {
    const u = await createUser();
    const { id, view } = await open(u);
    const q = view.questions[1];
    const result = await exam.leaveAttempt(id, { pending: [{ questionId: q.id, optionId: q.options[2].id }] });
    expect(result).toEqual({ submitted: true });
    const { data } = await admin().from("answers").select("chosen_option_id").eq("attempt_id", id);
    expect(data).toEqual([{ chosen_option_id: q.options[2].id }]);
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("submits with no answers when the only answer was cleared", async () => {
    const u = await createUser();
    const { id, view } = await open(u);
    const q = view.questions[0];
    await exam.saveAnswer({ attemptId: id, questionId: q.id, optionId: q.options[0].id });
    expect(await exam.leaveAttempt(id, { pending: [{ questionId: q.id, optionId: null }] })).toEqual({ submitted: true });
    expect(await status(id)).toBe("submitted");
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("cannot be used on another user's attempt", async () => {
    const owner = await createUser();
    const { id, view } = await open(owner);
    await exam.saveAnswer({ attemptId: id, questionId: view.questions[0].id, optionId: view.questions[0].options[0].id });
    as(bob);
    expect(await exam.leaveAttempt(id, {})).toEqual({ submitted: false });
    expect(await status(id)).toBe("running");
    await admin().from("attempts").delete().eq("user_id", owner.id);
    await deleteUser(owner.id);
  });

  it("ignores a malformed body", async () => {
    as(alice);
    expect(await exam.leaveAttempt("not-a-uuid", "junk")).toEqual({ submitted: false });
    const { id } = await open(alice);
    expect(await exam.leaveAttempt(id, { pending: [{ questionId: "x" }] })).toEqual({ submitted: false });
  });
});

describe("leave route", () => {
  const call = (attempt: string, headers: Record<string, string>) =>
    POST(new Request("http://x/api/exam/leave", { method: "POST", body: "{}", headers }), {
      params: Promise.resolve({ attemptId: attempt }),
    });

  it("refuses a request from another site or with no origin", async () => {
    as(alice);
    const id = attemptId(await start(alice, mixTemplate));
    expect((await call(id, { origin: "https://evil.example", host: "exam.example.com" })).status).toBe(403);
    expect((await call(id, { host: "exam.example.com" })).status).toBe(403);
  });

  it("accepts a request from the site itself", async () => {
    as(alice);
    const id = attemptId(await start(alice, mixTemplate));
    const res = await call(id, { origin: "https://exam.example.com", host: "exam.example.com" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ submitted: true });
  });
});
