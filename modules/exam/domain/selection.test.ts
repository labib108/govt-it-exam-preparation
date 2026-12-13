import { describe, expect, it } from "vitest";
import { NotEnoughQuestionsError, selectQuestions, shuffle } from "./selection";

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
      expect([err.subjectId, err.needed, err.available]).toEqual(["eng", 40, 30]);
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
