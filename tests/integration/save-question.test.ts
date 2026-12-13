import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anon, createUser, deleteUser, seedQuestion, type TestUser } from "./helpers";

let boss: TestUser;
let student: TestUser;
let seed: Awaited<ReturnType<typeof seedQuestion>>;
const created: string[] = [];

const args = (over: Record<string, unknown> = {}) => ({
  p_id: null,
  p_topic_id: seed.topicId,
  p_text: "What is TCP?",
  p_difficulty: 2,
  p_explanation: "Transport protocol",
  p_source: null,
  p_exam_tag: null,
  p_is_active: true,
  p_options: ["One", "Two", "Three", "Four"],
  p_correct: "C",
  ...over,
});

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  seed = await seedQuestion();
});
afterAll(async () => {
  await admin().from("questions").delete().in("id", created);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});

async function optionsOf(questionId: string) {
  const { data } = await admin().from("options").select("label, text, is_correct").eq("question_id", questionId).order("label");
  return data ?? [];
}

describe("save_question", () => {
  it("creates a question with four options and exactly one correct", async () => {
    const { data, error } = await boss.client.rpc("save_question", args());
    expect(error).toBeNull();
    created.push(data);
    const opts = await optionsOf(data);
    expect(opts.map((o) => o.text)).toEqual(["One", "Two", "Three", "Four"]);
    expect(opts.filter((o) => o.is_correct).map((o) => o.label)).toEqual(["C"]);
  });

  it("moves the correct flag when editing", async () => {
    const { data: id } = await boss.client.rpc("save_question", args());
    created.push(id);
    const { error } = await boss.client.rpc(
      "save_question",
      args({ p_id: id, p_text: "Edited", p_options: ["a", "b", "c", "d"], p_correct: "A" }),
    );
    expect(error).toBeNull();
    const opts = await optionsOf(id);
    expect(opts.map((o) => o.text)).toEqual(["a", "b", "c", "d"]);
    expect(opts.filter((o) => o.is_correct).map((o) => o.label)).toEqual(["A"]);
    const q = await admin().from("questions").select("text").eq("id", id).single();
    expect(q.data?.text).toBe("Edited");
  });

  it("rejects the wrong number of options and saves nothing", async () => {
    const { error } = await boss.client.rpc("save_question", args({ p_text: "Bad count", p_options: ["a", "b", "c"] }));
    expect(error).not.toBeNull();
    const q = await admin().from("questions").select("id").eq("text", "Bad count");
    expect(q.data).toEqual([]);
  });

  it("rejects an invalid correct letter", async () => {
    const { error } = await boss.client.rpc("save_question", args({ p_text: "Bad letter", p_correct: "E" }));
    expect(error).not.toBeNull();
  });

  it("rolls back the question when an option is invalid", async () => {
    const { error } = await boss.client.rpc("save_question", args({ p_text: "Rollback me", p_options: ["a", null, "c", "d"] }));
    expect(error).not.toBeNull();
    const q = await admin().from("questions").select("id").eq("text", "Rollback me");
    expect(q.data).toEqual([]);
  });

  it("rejects a student", async () => {
    const { error } = await student.client.rpc("save_question", args({ p_text: "Student made" }));
    expect(error).not.toBeNull();
    const q = await admin().from("questions").select("id").eq("text", "Student made");
    expect(q.data).toEqual([]);
  });

  it("rejects a logged-out caller", async () => {
    const { error } = await anon().rpc("save_question", args({ p_text: "Anon made" }));
    expect(error).not.toBeNull();
  });
});

describe("import_questions", () => {
  it("imports every row in one go", async () => {
    const rows = [1, 2].map((n) => ({
      topic_id: seed.topicId,
      text: `Bulk ${n}`,
      explanation: "e",
      options: ["a", "b", "c", "d"],
      correct: "B",
    }));
    const { data, error } = await boss.client.rpc("import_questions", { p_rows: rows });
    expect(error).toBeNull();
    expect(data).toBe(2);
    const q = await admin().from("questions").select("id").like("text", "Bulk %");
    expect(q.data).toHaveLength(2);
    created.push(...(q.data ?? []).map((r) => r.id));
  });

  it("imports nothing when one row is invalid", async () => {
    const good = { topic_id: seed.topicId, text: "AllOrNothing 1", options: ["a", "b", "c", "d"], correct: "A" };
    const bad = { topic_id: seed.topicId, text: "AllOrNothing 2", options: ["a", "b", "c", "d"], correct: "Z" };
    const { error } = await boss.client.rpc("import_questions", { p_rows: [good, bad] });
    expect(error).not.toBeNull();
    const q = await admin().from("questions").select("id").like("text", "AllOrNothing%");
    expect(q.data).toEqual([]);
  });

  it("rejects a student", async () => {
    const row = { topic_id: seed.topicId, text: "Student bulk", options: ["a", "b", "c", "d"], correct: "A" };
    const { error } = await student.client.rpc("import_questions", { p_rows: [row] });
    expect(error).not.toBeNull();
  });
});
