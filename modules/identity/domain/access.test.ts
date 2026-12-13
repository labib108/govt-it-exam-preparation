import { describe, expect, it } from "vitest";
import { decideAccess, homeFor } from "./access";

describe("decideAccess", () => {
  it("sends a logged-out visitor from /dashboard to /login", () => {
    expect(decideAccess("/dashboard", null)).toEqual({ allow: false, redirectTo: "/login" });
    expect(decideAccess("/dashboard/attempts/1", null)).toEqual({ allow: false, redirectTo: "/login" });
  });

  it("sends a logged-out visitor from /admin to /login", () => {
    expect(decideAccess("/admin", null)).toEqual({ allow: false, redirectTo: "/login" });
    expect(decideAccess("/admin/questions", null)).toEqual({ allow: false, redirectTo: "/login" });
  });

  it("sends a logged-out visitor from /exam and /results to /login", () => {
    expect(decideAccess("/exam/abc", null)).toEqual({ allow: false, redirectTo: "/login" });
    expect(decideAccess("/results/abc", null)).toEqual({ allow: false, redirectTo: "/login" });
    expect(decideAccess("/api/exam/abc/leave", null)).toEqual({ allow: false, redirectTo: "/login" });
    expect(decideAccess("/exam/abc", "student")).toEqual({ allow: true });
  });

  it("keeps the public pages open to everyone", () => {
    for (const p of ["/", "/about", "/syllabus", "/sample-mock", "/pricing", "/notices", "/notices/x", "/contact"]) {
      expect(decideAccess(p, null)).toEqual({ allow: true });
    }
  });

  it("sends a student from /admin to /dashboard", () => {
    expect(decideAccess("/admin", "student")).toEqual({ allow: false, redirectTo: "/dashboard" });
    expect(decideAccess("/admin/users", "student")).toEqual({ allow: false, redirectTo: "/dashboard" });
  });

  it("lets a student into /dashboard", () => {
    expect(decideAccess("/dashboard", "student")).toEqual({ allow: true });
  });

  it("lets an admin into /admin and /dashboard", () => {
    expect(decideAccess("/admin", "admin")).toEqual({ allow: true });
    expect(decideAccess("/dashboard", "admin")).toEqual({ allow: true });
  });

  it("does not treat look-alike paths as protected areas", () => {
    expect(decideAccess("/administrator", null)).toEqual({ allow: true });
    expect(decideAccess("/dashboards", null)).toEqual({ allow: true });
  });

  it("leaves public pages open", () => {
    expect(decideAccess("/", null)).toEqual({ allow: true });
    expect(decideAccess("/login", null)).toEqual({ allow: true });
  });
});

describe("homeFor", () => {
  it("routes each role to its area", () => {
    expect(homeFor("admin")).toBe("/admin");
    expect(homeFor("student")).toBe("/dashboard");
  });
});
