import { describe, expect, it } from "vitest";
import { canAnswer, formatClock, isExpired, remainingMs, serverOffsetMs, timerLevel } from "./timer";
import { paletteState } from "./palette";

describe("timer", () => {
  it("remaining time counts down and stops at zero", () => {
    expect(remainingMs(10_000, 4_000)).toBe(6_000);
    expect(remainingMs(10_000, 20_000)).toBe(0);
  });

  it("expires strictly after ends_at", () => {
    expect(isExpired(10_000, 10_000)).toBe(false);
    expect(isExpired(10_000, 10_001)).toBe(true);
  });

  it("accepts an answer only while running and before ends_at", () => {
    expect(canAnswer("running", 10_000, 9_000)).toBe(true);
    expect(canAnswer("running", 10_000, 10_001)).toBe(false);
    expect(canAnswer("submitted", 10_000, 9_000)).toBe(false);
    expect(canAnswer("auto_submitted", 10_000, 9_000)).toBe(false);
  });

  it("offset corrects a browser clock that is behind", () => {
    expect(serverOffsetMs(1_000_000, 940_000)).toBe(60_000);
  });

  it("goes warning under 10 minutes and danger under 2", () => {
    expect(timerLevel(30 * 60_000)).toBe("normal");
    expect(timerLevel(9 * 60_000)).toBe("warning");
    expect(timerLevel(90_000)).toBe("danger");
  });

  it("formats the clock", () => {
    expect(formatClock(60 * 60_000)).toBe("1:00:00");
    expect(formatClock(59 * 60_000 + 5_000)).toBe("59:05");
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(1)).toBe("00:01");
  });
});

describe("paletteState", () => {
  it("current beats flagged beats answered", () => {
    expect(paletteState({ isCurrent: true, flagged: true, answered: true })).toBe("current");
    expect(paletteState({ isCurrent: false, flagged: true, answered: true })).toBe("flagged");
    expect(paletteState({ isCurrent: false, flagged: false, answered: true })).toBe("answered");
    expect(paletteState({ isCurrent: false, flagged: false, answered: false })).toBe("unanswered");
  });
});
