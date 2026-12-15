import { describe, expect, it } from "vitest";
import {
  NotEnoughQuestionsError,
  poolSource,
  selectForTemplate,
  selectQuestions,
  shuffle,
  splitProportional,
  type TemplateShape,
} from "./selection";

const pool = (prefix: string, n: number) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

describe("selectQuestions", () => {
  const pools = { ict: pool("i", 80), eng: pool("e", 30), math: pool("m", 30) };

  it("takes exactly the mix count from each subject", () => {
    const ids = selectQuestions({ ict: 60, eng: 20, math: 20 }, pools);
    expect(ids).toHaveLength(100);
    expect(ids.filter((i) => i.startsWith("i"))).toHaveLength(60);
    expect(ids.filter((i) => i.startsWith("e"))).toHaveLength(20);
    expect(ids.filter((i) => i.startsWith("m"))).toHaveLength(20);
  });

  it("never repeats a question", () => {
    const ids = selectQuestions({ ict: 60, eng: 20, math: 20 }, pools);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("does not repeat a question that sits in two pools", () => {
    const ids = selectQuestions({ a: 2, b: 2 }, { a: ["x", "y", "z"], b: ["x", "y", "w", "v"] });
    expect(new Set(ids).size).toBe(4);
  });

  it("keeps subjects in mix order", () => {
    const ids = selectQuestions({ eng: 3, ict: 3 }, pools);
    expect(ids.slice(0, 3).every((i) => i.startsWith("e"))).toBe(true);
    expect(ids.slice(3).every((i) => i.startsWith("i"))).toBe(true);
  });

  it("fails with the short subject instead of padding from another", () => {
    expect(() => selectQuestions({ ict: 10, eng: 40 }, pools)).toThrow(NotEnoughQuestionsError);
    try {
      selectQuestions({ ict: 10, eng: 40 }, pools);
    } catch (e) {
      const err = e as NotEnoughQuestionsError;
      expect([err.groupId, err.needed, err.available]).toEqual(["eng", 40, 30]);
    }
  });

  it("fails when a subject has no pool", () => {
    expect(() => selectQuestions({ ghost: 1 }, pools)).toThrow(NotEnoughQuestionsError);
  });

  it("is random: a different seed gives a different pick", () => {
    const seeded = (seed: number) => () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const a = selectQuestions({ ict: 20 }, pools, seeded(1));
    const b = selectQuestions({ ict: 20 }, pools, seeded(2));
    expect(a).not.toEqual(b);
  });
});

describe("shuffle", () => {
  it("keeps the same items and does not change the input", () => {
    const input = [1, 2, 3, 4, 5];
    const out = shuffle(input);
    expect([...out].sort()).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

describe("splitProportional", () => {
  const sizes = { ds: 60, algo: 30, db: 10 };

  it("sums exactly to the total", () => {
    for (let s = 1; s <= 20; s++) {
      const counts = splitProportional(sizes, 50, seeded(s));
      expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(50);
    }
  });

  it("gives every non-empty topic at least one question", () => {
    const counts = splitProportional({ ...sizes, empty: 0 }, 10, seeded(3));
    expect(Object.keys(counts).sort()).toEqual(["algo", "db", "ds"]);
    expect(Math.min(...Object.values(counts))).toBeGreaterThanOrEqual(1);
  });

  it("never gives a topic more than it holds", () => {
    const counts = splitProportional({ a: 2, b: 50 }, 40, seeded(5));
    expect(counts.a).toBeLessThanOrEqual(2);
  });

  it("gives bigger topics more on average", () => {
    let ds = 0;
    let db = 0;
    for (let s = 1; s <= 200; s++) {
      const counts = splitProportional(sizes, 30, seeded(s));
      ds += counts.ds;
      db += counts.db;
    }
    expect(ds).toBeGreaterThan(db * 3);
  });

  it("differs between attempts", () => {
    const a = splitProportional(sizes, 30, seeded(1));
    const b = splitProportional(sizes, 30, seeded(2));
    expect(a).not.toEqual(b);
  });

  it("picks random topics when the total is below the topic count", () => {
    const counts = splitProportional({ a: 5, b: 5, c: 5, d: 5 }, 2, seeded(9));
    expect(Object.values(counts)).toEqual([1, 1]);
  });

  it("fails when the topics hold fewer questions than the total", () => {
    expect(() => splitProportional({ a: 3, b: 4 }, 8)).toThrow(NotEnoughQuestionsError);
  });
});

describe("selectForTemplate", () => {
  const topics = { t1: pool("a", 30), t2: pool("b", 20), t3: pool("c", 10) };
  const base = { total_questions: 20, subject_mix: {} };
  const shape = (kind: string, config: Record<string, unknown>, total = 20): TemplateShape => ({
    ...base,
    total_questions: total,
    kind,
    config,
  });

  it("topic_wise takes the total from the one topic", () => {
    const ids = selectForTemplate(shape("topic_wise", {}), topics, { topicId: "t1" });
    expect(ids).toHaveLength(20);
    expect(ids.every((i) => i.startsWith("a"))).toBe(true);
    expect(new Set(ids).size).toBe(20);
  });

  it("topic_wise fails when the topic is short", () => {
    expect(() => selectForTemplate(shape("topic_wise", {}), topics, { topicId: "t3" })).toThrow(
      NotEnoughQuestionsError,
    );
  });

  it("subject_custom follows the per-topic counts", () => {
    const ids = selectForTemplate(
      shape("subject_custom", { subject_id: "s", topic_counts: { t1: 12, t2: 5, t3: 3 } }),
      topics,
    );
    expect(ids.filter((i) => i.startsWith("a"))).toHaveLength(12);
    expect(ids.filter((i) => i.startsWith("b"))).toHaveLength(5);
    expect(ids.filter((i) => i.startsWith("c"))).toHaveLength(3);
  });

  it("subject_random returns the total with no repeats and a different mix per attempt", () => {
    const t = shape("subject_random", {});
    const pick = { subjectId: "s" };
    const a = selectForTemplate(t, topics, pick, seeded(1));
    const b = selectForTemplate(t, topics, pick, seeded(2));
    expect(a).toHaveLength(20);
    expect(new Set(a).size).toBe(20);
    const mix = (ids: string[]) => ["a", "b", "c"].map((p) => ids.filter((i) => i.startsWith(p)).length);
    expect(mix(a)).not.toEqual(mix(b));
  });

  it("subject_random fails when the subject holds too few questions", () => {
    expect(() => selectForTemplate(shape("subject_random", {}, 100), topics, { subjectId: "s" })).toThrow(
      NotEnoughQuestionsError,
    );
  });

  it("legacy_mix keeps using the subject mix", () => {
    const ids = selectForTemplate(
      { kind: "legacy_mix", total_questions: 3, subject_mix: { ict: 3 }, config: {} },
      { ict: pool("i", 5) },
    );
    expect(ids).toHaveLength(3);
  });

  it("topic_wise needs the student's topic", () => {
    expect(() => selectForTemplate(shape("topic_wise", {}), topics)).toThrow("config is invalid");
  });

  it("rejects a config that does not fit its kind", () => {
    expect(() => selectForTemplate(shape("subject_custom", {}), topics)).toThrow("config is invalid");
  });
});

describe("poolSource", () => {
  it("names the pools each kind needs", () => {
    const t = (kind: string, config: Record<string, unknown>, subject_mix = {}) => ({
      kind,
      total_questions: 1,
      subject_mix,
      config,
    });
    expect(poolSource(t("topic_wise", {}), { topicId: "x" })).toEqual({ by: "topic", ids: ["x"] });
    expect(poolSource(t("subject_random", {}), { subjectId: "s" })).toEqual({ by: "subject-topics", subjectId: "s" });
    expect(poolSource(t("subject_custom", { subject_id: "s", topic_counts: { a: 1, b: 2 } }))).toEqual({
      by: "topic",
      ids: ["a", "b"],
    });
    expect(poolSource(t("legacy_mix", {}, { s1: 2 }))).toEqual({ by: "subject", ids: ["s1"] });
  });

  it("topic_wise and subject_random throw without the student's choice", () => {
    const t = (kind: string) => ({ kind, total_questions: 1, subject_mix: {}, config: {} });
    expect(() => poolSource(t("topic_wise"))).toThrow("config is invalid");
    expect(() => poolSource(t("subject_random"))).toThrow("config is invalid");
  });
});
