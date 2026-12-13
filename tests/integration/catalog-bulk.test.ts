import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, anon, createUser, deleteUser, seedAttempt, seedQuestion, seedQuestions, seedTemplate, type TestUser } from "./helpers";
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

const catalog = await import("@/modules/catalog");
const identity = await import("@/modules/identity");
const exam = await import("@/modules/exam");

let boss: TestUser;
let student: TestUser;
let seed: Awaited<ReturnType<typeof seedQuestion>>;
const ids: string[] = [];

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  seed = await seedQuestion();
});
afterAll(async () => {
  await admin().from("questions").delete().in("id", ids);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});
beforeEach(() => {
  session.client = boss.client;
});

const questionIds = async (n: number) => {
  const { data } = await admin().from("questions").select("id").eq("topic_id", seed.topicId).order("created_at", { ascending: false }).limit(n);
  return data!.map((r) => r.id as string);
};

describe("bulk delete", () => {
  it("deletes the selected questions in one go for an admin", async () => {
    await seedQuestions(seed.topicId, 3);
    const picked = (await questionIds(3)).slice(0, 2);
    const r = await catalog.deleteQuestions(picked);
    expect(r.error).toBeUndefined();
    expect(r.message).toBe("Deleted 2 rows.");
    const { data } = await admin().from("questions").select("id").in("id", picked);
    expect(data).toEqual([]);
  });

  it("removes nothing when one of the questions is used in an attempt", async () => {
    await seedQuestions(seed.topicId, 2);
    const [free] = await questionIds(1);
    const subjectId = (await admin().from("topics").select("subject_id").eq("id", seed.topicId).single()).data!.subject_id as string;
    const templateId = await seedTemplate(subjectId);
    const attemptId = await seedAttempt({ userId: student.id, templateId, questionId: seed.questionId });
    const r = await catalog.deleteQuestions([free, seed.questionId]);
    expect(r.error).toMatch(/used in exam attempts/);
    const { data } = await admin().from("questions").select("id").in("id", [free, seed.questionId]);
    expect(data).toHaveLength(2);
    await admin().from("attempts").delete().eq("id", attemptId);
    await admin().from("exam_templates").delete().eq("id", templateId);
  });

  it("rejects an empty list, a bad id and more than 200 ids", async () => {
    expect((await catalog.deleteQuestions([])).error).toBeTruthy();
    expect((await catalog.deleteQuestions(["not-a-uuid"])).error).toBeTruthy();
    const many = Array.from({ length: 201 }, () => "11111111-1111-4111-8111-111111111111");
    expect((await catalog.deleteTopics(many)).error).toMatch(/Too many/);
  });

  it("rejects a student and a logged-out caller for every bulk action", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    session.client = student.client;
    for (const fn of [catalog.deleteSubjects, catalog.deleteTopics, catalog.deleteQuestions, catalog.deleteTemplates, catalog.deleteNotices]) {
      await expect(fn([id])).rejects.toThrow("REDIRECT:/dashboard");
    }
    session.client = anon();
    await expect(catalog.deleteQuestions([id])).rejects.toThrow("REDIRECT:/login");
    const { data } = await admin().from("questions").select("id").eq("id", seed.questionId);
    expect(data).toHaveLength(1);
  });
});

describe("question list filters", () => {
  it("filters by subject, topic and difficulty and sorts", async () => {
    const subjectId = (await admin().from("topics").select("subject_id").eq("id", seed.topicId).single()).data!.subject_id as string;
    await seedQuestions(seed.topicId, 2);
    const bySubject = await catalog.listQuestions({ subjectId, pageSize: 50 });
    expect(bySubject.rows.length).toBeGreaterThan(0);
    expect(bySubject.rows.every((r) => r.subject_name.startsWith("Subject"))).toBe(true);
    const none = await catalog.listQuestions({ subjectId: "11111111-1111-4111-8111-111111111111" });
    expect(none.total).toBe(0);
    const hard = await catalog.listQuestions({ topicId: seed.topicId, difficulty: 3 });
    expect(hard.rows.every((r) => r.difficulty === 3)).toBe(true);
    const sorted = await catalog.listQuestions({ topicId: seed.topicId, sort: "text", dir: "asc", pageSize: 50 });
    const texts = sorted.rows.map((r) => r.text);
    expect(texts).toEqual([...texts].sort());
  });
});

describe("overview counts", () => {
  it("returns counts to an admin", async () => {
    const counts = await catalog.getCatalogCounts();
    expect(counts.questions).toBeGreaterThan(0);
    expect(await identity.countStudents()).toBeGreaterThan(0);
    expect(await exam.countAttempts()).toBeGreaterThanOrEqual(0);
  });

  it("rejects a student", async () => {
    session.client = student.client;
    await expect(catalog.getCatalogCounts()).rejects.toThrow("REDIRECT:/dashboard");
    await expect(identity.countStudents()).rejects.toThrow("REDIRECT:/dashboard");
    await expect(exam.countAttempts()).rejects.toThrow("REDIRECT:/dashboard");
  });
});

describe("question save", () => {
  it("returns a message instead of redirecting for save and add another", async () => {
    const f = new FormData();
    const base: Record<string, string> = {
      topic_id: seed.topicId,
      text: `Another ${seed.questionId}`,
      difficulty: "2",
      option_A: "a",
      option_B: "b",
      option_C: "c",
      option_D: "d",
      correct: "A",
      intent: "another",
    };
    Object.entries(base).forEach(([k, v]) => f.set(k, v));
    const r = await catalog.saveQuestion({}, f);
    expect(r.message).toBe("Question saved.");
    const { data } = await admin().from("questions").select("id").eq("text", base.text).single();
    ids.push(data!.id);
  });
});
