import { describe, expect, it } from "vitest";
import { profileSchema } from "./profile";

const ok = { name: "Rafi", current: "", password: "", confirm: "" };

describe("profileSchema", () => {
  it("accepts a name with no password change", () => {
    expect(profileSchema.safeParse(ok).success).toBe(true);
  });
  it("trims the name and rejects an empty one", () => {
    expect(profileSchema.parse({ ...ok, name: "  Rafi  " }).name).toBe("Rafi");
    expect(profileSchema.safeParse({ ...ok, name: "   " }).success).toBe(false);
  });
  it("rejects a name over 100 characters", () => {
    expect(profileSchema.safeParse({ ...ok, name: "a".repeat(101) }).success).toBe(false);
  });
  it("rejects a new password without the current one", () => {
    expect(profileSchema.safeParse({ ...ok, password: "longenough1", confirm: "longenough1" }).success).toBe(false);
  });
  it("rejects a short password", () => {
    expect(profileSchema.safeParse({ ...ok, current: "old", password: "short", confirm: "short" }).success).toBe(false);
  });
  it("rejects a mismatched confirmation", () => {
    expect(profileSchema.safeParse({ ...ok, current: "old", password: "longenough1", confirm: "different1" }).success).toBe(false);
  });
  it("accepts a matching 8+ character password with the current one", () => {
    expect(profileSchema.safeParse({ ...ok, current: "old", password: "longenough1", confirm: "longenough1" }).success).toBe(true);
  });
});
