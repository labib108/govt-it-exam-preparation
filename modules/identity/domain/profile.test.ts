import { describe, expect, it } from "vitest";
import { initials, nameSchema, passwordSchema } from "./profile";

const pw = { current: "oldpassword", password: "longenough1", confirm: "longenough1" };

describe("nameSchema", () => {
  it("trims the name", () => {
    expect(nameSchema.parse({ name: "  Rafi  " }).name).toBe("Rafi");
  });
  it("rejects an empty name", () => {
    expect(nameSchema.safeParse({ name: "   " }).success).toBe(false);
  });
  it("rejects a name over 100 characters", () => {
    expect(nameSchema.safeParse({ name: "a".repeat(101) }).success).toBe(false);
  });
});

describe("passwordSchema", () => {
  it("accepts a matching 8+ character password with the current one", () => {
    expect(passwordSchema.safeParse(pw).success).toBe(true);
  });
  it("rejects a missing current password", () => {
    expect(passwordSchema.safeParse({ ...pw, current: "" }).success).toBe(false);
  });
  it("rejects a short new password", () => {
    expect(passwordSchema.safeParse({ ...pw, password: "short", confirm: "short" }).success).toBe(false);
  });
  it("rejects a mismatched confirmation", () => {
    expect(passwordSchema.safeParse({ ...pw, confirm: "different1" }).success).toBe(false);
  });
  it("rejects a new password equal to the current one", () => {
    expect(passwordSchema.safeParse({ current: "samepassword", password: "samepassword", confirm: "samepassword" }).success).toBe(false);
  });
});

describe("initials", () => {
  it("uses the first letters of the first two words", () => {
    expect(initials("rafi ahmed khan")).toBe("RA");
  });
  it("uses one letter for a single word", () => {
    expect(initials("Rafi")).toBe("R");
  });
  it("falls back to the given text when the name is empty", () => {
    expect(initials("  ", "admin@x.com")).toBe("A");
  });
});
