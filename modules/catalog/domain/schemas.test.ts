import { describe, expect, it } from "vitest";
import { checkSubjectMix, checkTopicCounts, questionSchema, templateSchema } from "./schemas";

const id1 = "11111111-1111-4111-8111-111111111111";
const id2 = "22222222-2222-4222-8222-222222222222";

describe("questionSchema", () => {
  const valid = { topic_id: id1, text: "Q?", options: ["a", "b", "c", "d"], correct: "C" };

  it("accepts four options and one correct letter", () => {
    expect(questionSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects fewer than four options", () => {
    expect(questionSchema.safeParse({ ...valid, options: ["a", "b", "c"] }).success).toBe(false);
  });

  it("rejects a blank option", () => {
    expect(questionSchema.safeParse({ ...valid, options: ["a", " ", "c", "d"] }).success).toBe(false);
  });

  it("rejects a missing or invalid correct letter", () => {
    expect(questionSchema.safeParse({ ...valid, correct: "E" }).success).toBe(false);
    expect(questionSchema.safeParse({ ...valid, correct: undefined }).success).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(questionSchema.safeParse({ ...valid, role: "admin" }).success).toBe(false);
  });
});

describe("checkSubjectMix / templateSchema", () => {
  it("accepts a mix that sums to the total", () => {
    expect(checkSubjectMix({ [id1]: 60, [id2]: 40 }, 100)).toBeNull();
  });

  it("rejects a mix that does not sum to the total", () => {
    expect(checkSubjectMix({ [id1]: 60, [id2]: 30 }, 100)).toContain("90");
  });

  it("rejects an empty mix and non-positive counts", () => {
    expect(checkSubjectMix({}, 10)).not.toBeNull();
    expect(checkSubjectMix({ [id1]: 0 }, 0)).not.toBeNull();
  });

  it("validates a whole template", () => {
    const base = {
      name: "Mock 1",
      duration_minutes: 60,
      total_questions: 100,
      required_plan: "free",
      kind: "legacy_mix",
      subject_mix: { [id1]: 60, [id2]: 40 },
    };
    expect(templateSchema.safeParse(base).success).toBe(true);
    expect(templateSchema.safeParse({ ...base, subject_mix: { [id1]: 60 } }).success).toBe(false);
    expect(templateSchema.safeParse({ ...base, required_plan: "gold" }).success).toBe(false);
  });
});

describe("templateSchema kinds", () => {
  const base = { name: "T", duration_minutes: 15, total_questions: 50, required_plan: "free" };

  it("builds the row for a topic-wise template with no topic bound", () => {
    const r = templateSchema.parse({ ...base, kind: "topic_wise", topic_id: id1 });
    expect(r).toMatchObject({ kind: "topic_wise", config: {}, subject_mix: {} });
  });

  it("builds the row for a subject-random template with no subject bound", () => {
    const r = templateSchema.parse({ ...base, kind: "subject_random", subject_id: id1 });
    expect(r).toMatchObject({ kind: "subject_random", config: {} });
  });

  it("builds the row for a subject-custom template when counts add up", () => {
    const r = templateSchema.parse({
      ...base,
      kind: "subject_custom",
      subject_id: id1,
      topic_counts: { [id2]: 30, [id1]: 20 },
    });
    expect(r.config).toEqual({ subject_id: id1, topic_counts: { [id2]: 30, [id1]: 20 } });
  });

  it("rejects subject-custom counts that do not add up", () => {
    const r = templateSchema.safeParse({
      ...base,
      kind: "subject_custom",
      subject_id: id1,
      topic_counts: { [id2]: 30 },
    });
    expect(r.success).toBe(false);
  });

  it("accepts topic-wise and subject-random without a topic or subject, and rejects an unknown kind", () => {
    expect(templateSchema.safeParse({ ...base, kind: "topic_wise" }).success).toBe(true);
    expect(templateSchema.safeParse({ ...base, kind: "subject_random" }).success).toBe(true);
    expect(templateSchema.safeParse({ ...base, kind: "mystery" }).success).toBe(false);
  });

  it("checkTopicCounts rejects empty, zero and wrong sums", () => {
    expect(checkTopicCounts({ [id1]: 5, [id2]: 5 }, 10)).toBeNull();
    expect(checkTopicCounts({}, 10)).not.toBeNull();
    expect(checkTopicCounts({ [id1]: 0 }, 0)).not.toBeNull();
    expect(checkTopicCounts({ [id1]: 5 }, 10)).toContain("5");
  });
});
