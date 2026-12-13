import { describe, expect, it } from "vitest";
import { accuracyBy, overview, weakTopics, type Outcome } from "./accuracy";

const o = (groupId: string, isCorrect: boolean | null): Outcome => ({ groupId, groupName: groupId.toUpperCase(), isCorrect });

describe("accuracyBy", () => {
  const outcomes = [o("net", true), o("net", true), o("net", false), o("net", null), o("db", false), o("db", false)];

  it("counts correct, wrong and skipped per group", () => {
    const net = accuracyBy(outcomes).find((a) => a.id === "net")!;
    expect(net).toMatchObject({ total: 4, correct: 2, wrong: 1, skipped: 1, percent: 50 });
  });

  it("lists the weakest group first", () => {
    expect(accuracyBy(outcomes).map((a) => a.id)).toEqual(["db", "net"]);
  });

  it("counts skipped questions against accuracy", () => {
    expect(accuracyBy([o("x", true), o("x", null)])[0].percent).toBe(50);
  });

  it("returns nothing for no outcomes", () => {
    expect(accuracyBy([])).toEqual([]);
  });
});

describe("weakTopics", () => {
  it("ignores topics with too few questions", () => {
    const outcomes = [o("tiny", false), ...Array.from({ length: 3 }, () => o("ok", true))];
    expect(weakTopics(outcomes).map((t) => t.id)).toEqual(["ok"]);
  });

  it("limits the list", () => {
    const outcomes = ["a", "b", "c"].flatMap((g) => [o(g, false), o(g, false), o(g, false)]);
    expect(weakTopics(outcomes, { limit: 2 })).toHaveLength(2);
  });
});

describe("overview", () => {
  it("averages and finds the best score", () => {
    expect(overview([{ score: 40, total: 100 }, { score: 60.5, total: 100 }])).toEqual({ count: 2, average: 50.25, best: 60.5 });
  });

  it("is zero with no attempts", () => {
    expect(overview([])).toEqual({ count: 0, average: 0, best: 0 });
  });
});
