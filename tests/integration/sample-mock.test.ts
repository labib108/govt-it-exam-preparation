import { beforeAll, describe, expect, it, vi } from "vitest";
import { seedQuestion, seedQuestions } from "./helpers";

vi.mock("server-only", () => ({}));
vi.mock("@/shared/supabase/admin", async () => {
  const { admin } = await import("./helpers");
  return { createAdminSupabase: () => admin() };
});

process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.TEST_SUPABASE_SERVICE_ROLE_KEY;
const exam = await import("@/modules/exam");

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.set(k, v));
  return f;
};

beforeAll(async () => {
  const q = await seedQuestion();
  await seedQuestions(q.topicId, 12); // enough for a full sample
});

describe("public sample mock", () => {
  it("serves ten random questions with four options and no correct flag", async () => {
    const mock = await exam.loadSampleMock();
    expect(mock.questions).toHaveLength(10);
    expect(new Set(mock.questions.map((q) => q.id)).size).toBe(10);
    expect(mock.questions.every((q) => q.options.length === 4)).toBe(true);
    expect(JSON.stringify(mock)).not.toMatch(/is_correct|isCorrect|explanation|because/);
  });

  it("marks the answers on the server and returns the explanations", async () => {
    const mock = await exam.loadSampleMock();
    // option B is the correct one for every seeded question
    const answers = Object.fromEntries(mock.questions.slice(0, 6).map((q, i) => [`q_${q.id}`, q.options[i < 4 ? 1 : 0].id]));
    const state = await exam.submitSampleMock({}, form({ token: mock.token, ...answers }));
    expect(state.score).toEqual({ correct: 4, wrong: 2, skipped: 4 });
    expect(state.review).toHaveLength(10);
    const first = state.review!.find((r) => r.questionId === mock.questions[0].id)!;
    expect(first.correctOptionId).toBe(mock.questions[0].options[1].id);
    expect(first.chosenOptionId).toBe(mock.questions[0].options[1].id);
  });

  it("refuses a forged or missing token", async () => {
    const mock = await exam.loadSampleMock();
    const [payload] = mock.token.split(".");
    for (const token of ["", "junk", `${payload}.forged`, `${Buffer.from(JSON.stringify({ ids: ["x"], exp: 9e15 })).toString("base64url")}.${mock.token.split(".")[1]}`]) {
      const state = await exam.submitSampleMock({}, form({ token }));
      expect(state.error).toMatch(/expired/);
      expect(state.review).toBeUndefined();
    }
    expect((await exam.submitSampleMock({}, new FormData())).error).toBeTruthy();
  });

  it("only reveals the questions named in the token", async () => {
    const mock = await exam.loadSampleMock();
    const other = await seedQuestion();
    const state = await exam.submitSampleMock({}, form({ token: mock.token, [`q_${other.questionId}`]: other.optionIds.B }));
    expect(state.review!.map((r) => r.questionId).sort()).toEqual(mock.questions.map((q) => q.id).sort());
    expect(state.review!.some((r) => r.questionId === other.questionId)).toBe(false);
  });
});
