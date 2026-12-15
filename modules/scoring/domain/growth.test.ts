import { describe, expect, it } from "vitest";
import { attemptsPerDay, attemptsPerPeriod, growthPoints } from "./growth";

describe("growthPoints", () => {
  it("orders oldest first, skips unmarked, gives percent", () => {
    const pts = growthPoints([
      { startedAt: "2026-02-01T00:00:00Z", score: 50, totalQuestions: 100 },
      { startedAt: "2026-01-01T00:00:00Z", score: 25.5, totalQuestions: 100 },
      { startedAt: "2026-03-01T00:00:00Z", score: null, totalQuestions: 100 },
    ]);
    expect(pts.map((p) => p.percent)).toEqual([25.5, 50]);
  });
});

describe("attemptsPerDay", () => {
  it("counts per day over a fixed window with zero days filled", () => {
    const d = attemptsPerDay(
      [{ startedAt: "2026-01-03T10:00:00Z" }, { startedAt: "2026-01-03T12:00:00Z" }, { startedAt: "2025-12-01T00:00:00Z" }],
      new Date("2026-01-04T05:00:00Z"),
      3,
    );
    expect(d).toEqual([
      { date: "2026-01-02", count: 0 },
      { date: "2026-01-03", count: 2 },
      { date: "2026-01-04", count: 0 },
    ]);
  });
});

describe("attemptsPerPeriod", () => {
  const attempts = [
    { startedAt: "2026-01-05T10:00:00Z" }, // Monday
    { startedAt: "2026-01-11T10:00:00Z" }, // Sunday, same week
    { startedAt: "2025-12-20T10:00:00Z" },
  ];
  const now = new Date("2026-01-14T00:00:00Z");
  it("buckets by Monday-start week", () => {
    const w = attemptsPerPeriod(attempts, now, "weekly");
    expect(w).toHaveLength(12);
    expect(w.at(-1)).toEqual({ date: "2026-01-12", count: 0 });
    expect(w.at(-2)).toEqual({ date: "2026-01-05", count: 2 });
    expect(w.at(-5)).toEqual({ date: "2025-12-15", count: 1 });
  });
  it("buckets by month", () => {
    const m = attemptsPerPeriod(attempts, now, "monthly");
    expect(m.at(-1)).toEqual({ date: "2026-01-01", count: 2 });
    expect(m.at(-2)).toEqual({ date: "2025-12-01", count: 1 });
  });
});
