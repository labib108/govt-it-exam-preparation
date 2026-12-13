import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, anon, createUser, deleteUser, seedQuestion, type TestUser } from "./helpers";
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

let boss: TestUser;
let student: TestUser;
let seed: Awaited<ReturnType<typeof seedQuestion>>;
const tag = Math.random().toString(36).slice(2, 8);

const form = (over: Record<string, string> = {}, omit: string[] = []) => {
  const base: Record<string, string> = {
    topic_id: seed.topicId,
    text: `Action question ${tag}`,
    explanation: "why",
    difficulty: "2",
    option_A: "a",
    option_B: "b",
    option_C: "c",
    option_D: "d",
    correct: "D",
    is_active: "on",
    ...over,
  };
  const f = new FormData();
  Object.entries(base).forEach(([k, v]) => !omit.includes(k) && f.set(k, v));
  return f;
};

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  seed = await seedQuestion();
});
afterAll(async () => {
  await admin().from("questions").delete().like("text", `%${tag}%`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});
beforeEach(() => {
  session.client = boss.client;
});

describe("question actions", () => {
  it("saves a valid question and redirects to the list", async () => {
    await expect(catalog.saveQuestion({}, form())).rejects.toThrow("REDIRECT:/admin/questions");
    const { data } = await admin().from("questions").select("id, options(label, is_correct)").eq("text", `Action question ${tag}`).single();
    expect(data?.options).toHaveLength(4);
    expect(data?.options.filter((o) => o.is_correct).map((o) => o.label)).toEqual(["D"]);
  });

  it("edits an existing question", async () => {
    const { data } = await admin().from("questions").select("id").eq("text", `Action question ${tag}`).single();
    const f = form({ id: data!.id, text: `Edited ${tag}`, correct: "A" });
    await expect(catalog.saveQuestion({}, f)).rejects.toThrow("REDIRECT:/admin/questions");
    const q = await catalog.getQuestion(data!.id);
    expect(q?.text).toBe(`Edited ${tag}`);
    expect(q?.options.find((o) => o.is_correct)?.label).toBe("A");
  });

  it("returns an error when no correct option is chosen", async () => {
    const r = await catalog.saveQuestion({}, form({ text: `NoCorrect ${tag}` }, ["correct"]));
    expect(r.error).toBeTruthy();
    const { data } = await admin().from("questions").select("id").eq("text", `NoCorrect ${tag}`);
    expect(data).toEqual([]);
  });

  it("returns an error when an option is blank", async () => {
    const r = await catalog.saveQuestion({}, form({ text: `Blank ${tag}`, option_B: " " }));
    expect(r.error).toBe("Every option needs text.");
  });

  it("returns an error for an unknown topic", async () => {
    const r = await catalog.saveQuestion({}, form({ text: `NoTopic ${tag}`, topic_id: "11111111-1111-4111-8111-111111111111" }));
    expect(r.error).toBeTruthy();
  });

  it("lists and filters questions for an admin", async () => {
    const list = await catalog.listQuestions({ search: `Edited ${tag}` });
    expect(list.rows).toHaveLength(1);
    expect(list.rows[0].subject_name).toMatch(/^Subject /);
    expect((await catalog.listQuestions({ search: "%" })).rows.every((r) => r.text.includes("%"))).toBe(true);
  });

  it("refuses to delete a question used in an attempt", async () => {
    const { data } = await admin().from("questions").select("id").eq("text", `Edited ${tag}`).single();
    const tpl = await admin().from("exam_templates").insert({ name: `T ${tag}`, duration_minutes: 1, total_questions: 1, subject_mix: { [seed.subjectId]: 1 } }).select("id").single();
    const att = await admin().from("attempts").insert({ user_id: student.id, template_id: tpl.data!.id, ends_at: new Date(Date.now() + 60000).toISOString() }).select("id").single();
    await admin().from("attempt_questions").insert({ attempt_id: att.data!.id, question_id: data!.id, position: 1 });
    const f = new FormData();
    f.set("id", data!.id);
    const r = await catalog.deleteQuestion({}, f);
    expect(r.error).toMatch(/Deactivate/);
    await admin().from("attempts").delete().eq("id", att.data!.id);
    await admin().from("exam_templates").delete().eq("id", tpl.data!.id);
  });

  it("rejects a student saving or deleting a question", async () => {
    session.client = student.client;
    await expect(catalog.saveQuestion({}, form({ text: `Student ${tag}` }))).rejects.toThrow("REDIRECT:/dashboard");
    const f = new FormData();
    f.set("id", "11111111-1111-4111-8111-111111111111");
    await expect(catalog.deleteQuestion({}, f)).rejects.toThrow("REDIRECT:/dashboard");
    await expect(catalog.listQuestions({})).rejects.toThrow("REDIRECT:/dashboard");
    await expect(catalog.getQuestion(seed.questionId)).rejects.toThrow("REDIRECT:/dashboard");
    const { data } = await admin().from("questions").select("id").eq("text", `Student ${tag}`);
    expect(data).toEqual([]);
  });

  it("rejects a logged-out caller", async () => {
    session.client = anon();
    await expect(catalog.saveQuestion({}, form({ text: `Anon ${tag}` }))).rejects.toThrow("REDIRECT:/login");
  });
});
