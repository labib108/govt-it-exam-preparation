import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, createUser, deleteUser, seedAttempt, seedMixTemplate, seedQuestion, seedQuestions, type TestUser } from "./helpers";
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
const scoring = await import("@/modules/scoring");

let alice: TestUser;
let bob: TestUser;
let seed: Awaited<ReturnType<typeof seedQuestion>>;
const templates: string[] = [];
const as = (u: TestUser) => {
  session.client = u.client;
};

/** Starts a 4-question exam and answers it: `picks` is the option label per position, or null to skip. */
async function takeExam(u: TestUser, picks: (string | null)[], finish = true) {
  const t = await seedMixTemplate({ mix: { [seed.subjectId]: picks.length } });
  templates.push(t);
  as(u);
  const started = await exam.startAttempt(t);
  if ("error" in started) throw new Error(started.error);
  const view = await exam.getExamView(started.attemptId);
  if (view?.state !== "running") throw new Error("expected running");
  for (const [i, label] of picks.entries()) {
    if (!label) continue;
    const q = view.questions[i];
    await exam.saveAnswer({
      attemptId: started.attemptId,
      questionId: q.id,
      optionId: q.options.find((o) => o.label === label)!.id,
    });
  }
  if (finish) await exam.submitAttempt(started.attemptId);
  return started.attemptId;
}

beforeAll(async () => {
  [alice, bob] = await Promise.all([createUser(), createUser()]);
  seed = await seedQuestion();
  await seedQuestions(seed.topicId, 5); // 6 questions, correct option is always B
});

afterAll(async () => {
  const svc = admin();
  await svc.from("attempts").delete().in("user_id", [alice.id, bob.id]);
  await svc.from("exam_templates").delete().in("id", templates);
  await Promise.all([alice, bob].map((u) => deleteUser(u.id)));
});

describe("marking", () => {
  it("scores correct, wrong and skipped with the template's negative mark", async () => {
    const id = await takeExam(alice, ["B", "B", "A", null]);
    const result = await scoring.getResult(id);
    expect(result!.attempt).toMatchObject({ correct: 2, wrong: 1, skipped: 1, score: 1.75 });
    expect(result!.total).toBe(4);
  });

  it("stores is_correct on answers and the totals on the attempt", async () => {
    const id = await takeExam(alice, ["B", "A", null, null]);
    await scoring.getResult(id);
    const { data: answers } = await admin().from("answers").select("is_correct").eq("attempt_id", id);
    expect(answers!.map((a) => a.is_correct).sort()).toEqual([false, true]);
    const { data: attempt } = await admin()
      .from("attempts")
      .select("score, correct_count, wrong_count, skipped_count")
      .eq("id", id)
      .single();
    expect(attempt).toEqual({ score: 0.75, correct_count: 1, wrong_count: 1, skipped_count: 2 });
  });

  it("marks only once: a second read changes nothing", async () => {
    const id = await takeExam(alice, ["B", "A", "B", "A"]);
    const first = await scoring.getResult(id);
    const before = (await admin().from("attempts").select("*").eq("id", id).single()).data;
    const second = await scoring.getResult(id);
    const after = (await admin().from("attempts").select("*").eq("id", id).single()).data;
    expect(second!.attempt).toEqual(first!.attempt);
    expect(after).toEqual(before);
  });

  it("two reads at the same time give the same totals", async () => {
    const id = await takeExam(alice, ["B", "B", "B", "A"]);
    const [x, y] = await Promise.all([scoring.getResult(id), scoring.getResult(id)]);
    expect(x!.attempt.score).toBe(2.75);
    expect(y!.attempt.score).toBe(2.75);
  });

  it("an attempt with no answers scores zero", async () => {
    const id = await takeExam(alice, [null, null, null, null]);
    expect((await scoring.getResult(id))!.attempt).toMatchObject({ correct: 0, wrong: 0, skipped: 4, score: 0 });
  });

  it("marks an auto-submitted attempt too", async () => {
    const t = await seedMixTemplate({ mix: { [seed.subjectId]: 1 } });
    templates.push(t);
    const id = await seedAttempt({ userId: bob.id, templateId: t, questionId: seed.questionId, endsInMs: -60_000 });
    as(bob);
    await exam.saveAnswer({ attemptId: id, questionId: seed.questionId, optionId: seed.optionIds.B }); // late: rejected
    const result = await scoring.getResult(id);
    expect(result!.attempt.status).toBe("auto_submitted");
    expect(result!.attempt).toMatchObject({ correct: 0, wrong: 0, skipped: 1, score: 0 });
  });
});

describe("result content", () => {
  it("lists every question with the chosen answer, the correct answer and the explanation", async () => {
    const id = await takeExam(alice, ["B", "A", null, "B"]);
    const result = await scoring.getResult(id);
    expect(result!.questions).toHaveLength(4);
    const [first, second, third] = result!.questions;
    expect(first.options.find((o) => o.isCorrect)!.label).toBe("B");
    expect(first.options.find((o) => o.id === first.chosenOptionId)!.label).toBe("B");
    expect(first.isCorrect).toBe(true);
    expect(second.isCorrect).toBe(false);
    expect(third.chosenOptionId).toBeNull();
    expect(third.isCorrect).toBeNull();
    expect(result!.questions.every((q) => typeof q.explanation === "string")).toBe(true);
  });

  it("reports accuracy per subject and per topic", async () => {
    const id = await takeExam(alice, ["B", "B", "A", null]);
    const result = await scoring.getResult(id);
    expect(result!.bySubject).toHaveLength(1);
    expect(result!.bySubject[0]).toMatchObject({ total: 4, correct: 2, wrong: 1, skipped: 1, percent: 50 });
    expect(result!.byTopic[0].id).toBe(seed.topicId);
  });
});

describe("review is hidden until the attempt is finished", () => {
  it("returns nothing for a running attempt, with no answers or explanations", async () => {
    const id = await takeExam(alice, ["B", null, null, null], false);
    as(alice);
    expect(await scoring.getResult(id)).toBeNull();
    expect(await exam.loadAttemptForReview(id)).toBeNull();
    const { data } = await admin().from("attempts").select("score, status").eq("id", id).single();
    expect(data).toEqual({ score: null, status: "running" });
    const { data: answers } = await admin().from("answers").select("is_correct").eq("attempt_id", id);
    expect(answers!.every((a) => a.is_correct === null)).toBe(true);
    await exam.submitAttempt(id);
  });

  it("does not show another user's result", async () => {
    const id = await takeExam(alice, ["B", "B", "B", "B"]);
    as(bob);
    expect(await scoring.getResult(id)).toBeNull();
    const { data } = await admin().from("attempts").select("score").eq("id", id).single();
    expect(data!.score).toBeNull(); // bob's read did not mark it either
  });

  it("logged-out callers are redirected", async () => {
    const { anon } = await import("./helpers");
    session.client = anon();
    await expect(scoring.getResult("00000000-0000-4000-8000-000000000000")).rejects.toThrow("REDIRECT:/login");
    await expect(scoring.getDashboard()).rejects.toThrow("REDIRECT:/login");
  });
});

describe("dashboard", () => {
  it("shows an overview, finished attempts and the weakest topic", async () => {
    const u = await createUser();
    const weak = await seedQuestion();
    await seedQuestions(weak.topicId, 3); // 4 questions
    const t = await seedMixTemplate({ mix: { [weak.subjectId]: 4 } });
    templates.push(t);
    as(u);
    const started = await exam.startAttempt(t);
    if ("error" in started) throw new Error(started.error);
    const view = await exam.getExamView(started.attemptId);
    if (view?.state !== "running") throw new Error("expected running");
    for (const q of view.questions) {
      await exam.saveAnswer({ attemptId: started.attemptId, questionId: q.id, optionId: q.options.find((o) => o.label === "A")!.id });
    }
    await exam.submitAttempt(started.attemptId);

    const dash = await scoring.getDashboard();
    expect(dash.attempts).toHaveLength(1);
    expect(dash.attempts[0].score).toBe(-1);
    expect(dash.overview).toEqual({ count: 1, average: -1, best: -1 });
    expect(dash.weakTopics[0]).toMatchObject({ id: weak.topicId, total: 4, correct: 0, percent: 0 });

    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("marks unmarked finished attempts when it loads", async () => {
    const u = await createUser();
    const t = await seedMixTemplate({ mix: { [seed.subjectId]: 1 } });
    templates.push(t);
    await seedAttempt({ userId: u.id, templateId: t, questionId: seed.questionId, status: "submitted" });
    as(u);
    const dash = await scoring.getDashboard();
    expect(dash.attempts[0].score).toBe(0);
    await admin().from("attempts").delete().eq("user_id", u.id);
    await deleteUser(u.id);
  });

  it("is empty for a new student", async () => {
    const u = await createUser();
    as(u);
    expect(await scoring.getDashboard()).toEqual({ overview: { count: 0, average: 0, best: 0 }, attempts: [], weakTopics: [] });
    await deleteUser(u.id);
  });
});

describe("attempts list", () => {
  const params = { q: "", page: 1, pageSize: 10, sort: "startedAt", dir: "desc" as const, filters: {} };

  it("pages only the signed-in student's attempts, never another student's", async () => {
    const mine = await takeExam(alice, ["B", null]);
    const theirs = await takeExam(bob, ["B", "B"]);

    as(alice);
    const list = await scoring.pageAttempts(params);
    const ids = list.rows.map((r) => r.id);
    expect(ids).toContain(mine);
    expect(ids).not.toContain(theirs);
    expect(list.total).toBe(ids.length);
  });

  it("filters by status and carries a ready-made status label", async () => {
    as(alice);
    const none = await scoring.pageAttempts({ ...params, filters: { status: "auto_submitted" } });
    expect(none.rows.every((r) => r.status === "auto_submitted")).toBe(true);
    const some = await scoring.pageAttempts({ ...params, filters: { status: "submitted" } });
    expect(some.rows.length).toBeGreaterThan(0);
    expect(some.rows[0]).toMatchObject({ statusLabel: "Submitted", statusTone: "success" });
  });

  it("redirects a logged-out caller", async () => {
    const { anon } = await import("./helpers");
    session.client = anon();
    await expect(scoring.pageAttempts(params)).rejects.toThrow("REDIRECT:/login");
  });
});
