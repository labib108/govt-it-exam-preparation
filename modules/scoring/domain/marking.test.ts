import { describe, expect, it } from "vitest";
import { markAttempt } from "./marking";

const qs = [
  { questionId: "q1", correctOptionId: "a" },
  { questionId: "q2", correctOptionId: "b" },
  { questionId: "q3", correctOptionId: "c" },
  { questionId: "q4", correctOptionId: "d" },
];

describe("markAttempt", () => {
  it("gives +1 per correct answer", () => {
    const r = markAttempt(qs, { q1: "a", q2: "b", q3: "c", q4: "d" }, 0.25);
    expect(r).toMatchObject({ correct: 4, wrong: 0, skipped: 0, score: 4 });
  });

  it("takes the negative mark off each wrong answer", () => {
    const r = markAttempt(qs, { q1: "a", q2: "x", q3: "x", q4: "x" }, 0.25);
    expect(r).toMatchObject({ correct: 1, wrong: 3, skipped: 0, score: 0.25 });
  });

  it("scores skipped questions as zero, whether missing or null", () => {
    const r = markAttempt(qs, { q1: "a", q2: null }, 0.25);
    expect(r).toMatchObject({ correct: 1, wrong: 0, skipped: 3, score: 1 });
    expect(r.marks).toEqual({ q1: true });
  });

  it("can go below zero", () => {
    expect(markAttempt(qs, { q1: "x", q2: "x" }, 0.5).score).toBe(-1);
  });

  it("works with no negative marking", () => {
    expect(markAttempt(qs, { q1: "x", q2: "b" }, 0).score).toBe(1);
  });

  it("handles quarter marks without float drift", () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ questionId: `q${i}`, correctOptionId: "a" }));
    const chosen = Object.fromEntries(many.map((q) => [q.questionId, "x"]));
    expect(markAttempt(many, chosen, 0.1).score).toBe(-1);
    expect(markAttempt(many, chosen, 0.33).score).toBe(-3.3);
  });

  it("ignores answers to questions that are not in the attempt", () => {
    const r = markAttempt(qs, { q1: "a", ghost: "a" }, 0.25);
    expect(r.correct + r.wrong + r.skipped).toBe(4);
  });

  it("marks the same attempt the same way twice", () => {
    const chosen = { q1: "a", q2: "x" };
    expect(markAttempt(qs, chosen, 0.25)).toEqual(markAttempt(qs, chosen, 0.25));
  });

  it("totals add up to the number of questions", () => {
    const r = markAttempt(qs, { q1: "a", q2: "x" }, 0.25);
    expect(r.correct + r.wrong + r.skipped).toBe(qs.length);
  });
});
