import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createUser, deleteUser, type TestUser } from "./helpers";
import { session } from "./mock-session";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("@/shared/supabase/server", async () => {
  const { session } = await import("./mock-session");
  return { createServerSupabase: async () => session.client };
});

const identity = await import("@/modules/identity");

let boss: TestUser;
let student: TestUser;
beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
});
afterAll(async () => {
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});

describe("admin users list", () => {
  it("shows an admin every user with role and plan", async () => {
    session.client = boss.client;
    const users = await identity.listUsers();
    expect(users.find((u) => u.id === boss.id)).toMatchObject({ role: "admin", plan: "free" });
    expect(users.find((u) => u.id === student.id)).toMatchObject({ role: "student", plan: "free" });
    expect(Object.keys(users[0]).sort()).toEqual(["created_at", "id", "name", "plan", "role", "updated_at"]);
  });

  it("sends a student away", async () => {
    session.client = student.client;
    await expect(identity.listUsers()).rejects.toThrow("REDIRECT:/dashboard");
  });

  it("sends a logged-out visitor to log in", async () => {
    const { anon } = await import("./helpers");
    session.client = anon();
    await expect(identity.listUsers()).rejects.toThrow("REDIRECT:/login");
  });

  it("gives a student at the database only their own profile", async () => {
    const { data } = await student.client.from("profiles").select("id");
    expect(data).toEqual([{ id: student.id }]);
  });
});
