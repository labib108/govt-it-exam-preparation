import { describe, expect, it } from "vitest";
import { attemptStatus } from "./attempt-status";

describe("attemptStatus", () => {
  it("labels a normal submit as success", () => {
    expect(attemptStatus("submitted")).toEqual({ label: "Submitted", tone: "success" });
  });
  it("labels a time-up submit as a warning, with the reason in the text", () => {
    expect(attemptStatus("auto_submitted")).toEqual({ label: "Time up, submitted", tone: "warning" });
  });
});
