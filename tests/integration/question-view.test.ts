import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  anon,
  createUser,
  deleteUser,
  seedAttempt,
  seedQuestion,
  seedTemplate,
  type TestUser,
} from "./helpers";

let alice: TestUser;
let bob: TestUser;
let adminUser: TestUser;
let q: Awaited<ReturnType<typeof seedQuestion>>;
let attemptId: string;

beforeAll(async () => {
  [alice, bob, adminUser] = await Promise.all([createUser(), createUser(), createUser("admin")]);
  q = await seedQuestion();
  const templateId = await seedTemplate(q.subjectId);
  attemptId = await seedAttempt({ userId: alice.id, templateId, questionId: q.questionId });
});

afterAll(async () => {
  await Promise.all([alice, bob, adminUser].map((u) => deleteUser(u.id)));
});

describe("attempt_question_options view", () => {
  it("returns the question and all four options for the owner", async () => {
    const { data, error } = await alice.client
      .from("attempt_question_options")
      .select("*")
      .eq("attempt_id", attemptId);
    expect(error).toBeNull();
    expect(data).toHaveLength(4);
    expect(data?.map((r) => r.option_label).sort()).toEqual(["A", "B", "C", "D"]);
    expect(data?.[0].question_text).toMatch(/^Question /);
  });

  it("never exposes is_correct or the explanation", async () => {
    const { data } = await alice.client.from("attempt_question_options").select("*").eq("attempt_id", attemptId);
    for (const row of data ?? []) {
      expect(Object.keys(row)).not.toContain("is_correct");
      expect(Object.keys(row)).not.toContain("explanation");
      expect(JSON.stringify(row)).not.toContain("because");
    }
    const probe = await alice.client.from("attempt_question_options").select("is_correct");
    expect(probe.error).not.toBeNull();
  });

  it("returns nothing for another student's attempt", async () => {
    const { data } = await bob.client.from("attempt_question_options").select("*").eq("attempt_id", attemptId);
    expect(data).toEqual([]);
  });

  it("filters by the caller, not the role: an admin sees none of a student's attempt", async () => {
    const { data } = await adminUser.client.from("attempt_question_options").select("*").eq("attempt_id", attemptId);
    expect(data).toEqual([]);
  });

  it("is not readable by logged-out visitors", async () => {
    const { data, error } = await anon().from("attempt_question_options").select("*");
    expect(error !== null || data?.length === 0).toBe(true);
  });
});
