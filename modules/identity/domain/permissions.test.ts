import { describe, expect, it } from "vitest";
import { canStartTemplate, isAdmin, isPlan, isRole } from "./permissions";

describe("role and plan checks", () => {
  it("recognises only known roles", () => {
    expect(isRole("admin")).toBe(true);
    expect(isRole("student")).toBe(true);
    expect(isRole("superuser")).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });

  it("recognises only known plans", () => {
    expect(isPlan("free")).toBe(true);
    expect(isPlan("paid")).toBe(true);
    expect(isPlan("gold")).toBe(false);
  });

  it("treats only the admin role as admin", () => {
    expect(isAdmin({ role: "admin" })).toBe(true);
    expect(isAdmin({ role: "student" })).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });

  it("lets a free user start free templates only", () => {
    expect(canStartTemplate("free", "free")).toBe(true);
    expect(canStartTemplate("free", "paid")).toBe(false);
  });

  it("lets a paid user start free and paid templates", () => {
    expect(canStartTemplate("paid", "free")).toBe(true);
    expect(canStartTemplate("paid", "paid")).toBe(true);
  });
});
