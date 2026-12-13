import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, anon, createUser, deleteUser, type TestUser } from "./helpers";
import { session } from "./mock-session";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT:${path}`);
  },
}));
vi.mock("@/shared/supabase/server", async () => {
  const { session } = await import("./mock-session");
  return { createServerSupabase: async () => session.client };
});

const catalog = await import("@/modules/catalog");

const form = (data: Record<string, string>) => {
  const f = new FormData();
  Object.entries(data).forEach(([k, v]) => f.set(k, v));
  return f;
};

let boss: TestUser;
let student: TestUser;
const tag = randomUUID().slice(0, 8);

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
});
afterAll(async () => {
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
  await admin().from("subjects").delete().like("name", `%${tag}%`);
});
beforeEach(() => {
  session.client = boss.client;
});

describe("subject and topic actions", () => {
  it("lets an admin create, rename and delete a subject", async () => {
    const created = await catalog.createSubject({}, form({ name: `Sub ${tag}`, sort_order: "3" }));
    expect(created.error).toBeUndefined();
    const { data } = await admin().from("subjects").select("id, sort_order").eq("name", `Sub ${tag}`).single();
    expect(data?.sort_order).toBe(3);

    const renamed = await catalog.updateSubject({}, form({ id: data!.id, name: `Sub2 ${tag}`, sort_order: "1" }));
    expect(renamed.error).toBeUndefined();
    const check = await admin().from("subjects").select("name").eq("id", data!.id).single();
    expect(check.data?.name).toBe(`Sub2 ${tag}`);

    const removed = await catalog.deleteSubject({}, form({ id: data!.id }));
    expect(removed.error).toBeUndefined();
    const gone = await admin().from("subjects").select("id").eq("id", data!.id);
    expect(gone.data).toEqual([]);
  });

  it("creates topics and refuses to delete a subject that still has topics", async () => {
    await catalog.createSubject({}, form({ name: `Keep ${tag}` }));
    const { data: subject } = await admin().from("subjects").select("id").eq("name", `Keep ${tag}`).single();
    const topic = await catalog.createTopic({}, form({ subject_id: subject!.id, name: `Topic ${tag}` }));
    expect(topic.error).toBeUndefined();

    const blocked = await catalog.deleteSubject({}, form({ id: subject!.id }));
    expect(blocked.error).toMatch(/still in use/);

    const { data: t } = await admin().from("topics").select("id").eq("name", `Topic ${tag}`).single();
    expect((await catalog.updateTopic({}, form({ id: t!.id, name: `Renamed ${tag}` }))).error).toBeUndefined();
    expect((await catalog.deleteTopic({}, form({ id: t!.id }))).error).toBeUndefined();
    expect((await catalog.deleteSubject({}, form({ id: subject!.id }))).error).toBeUndefined();
  });

  it("reports a duplicate subject name", async () => {
    await catalog.createSubject({}, form({ name: `Dup ${tag}` }));
    const again = await catalog.createSubject({}, form({ name: `Dup ${tag}` }));
    expect(again.error).toBe("That name already exists.");
  });

  it("rejects invalid input without touching the database", async () => {
    expect((await catalog.createSubject({}, form({ name: "   " }))).error).toBeTruthy();
    expect((await catalog.createTopic({}, form({ subject_id: "nope", name: "x" }))).error).toBeTruthy();
    expect((await catalog.deleteSubject({}, form({ id: "nope" }))).error).toBeTruthy();
  });

  it("rejects a student calling an admin action", async () => {
    session.client = student.client;
    await expect(catalog.createSubject({}, form({ name: `Evil ${tag}` }))).rejects.toThrow("REDIRECT:/dashboard");
    const { data } = await admin().from("subjects").select("id").eq("name", `Evil ${tag}`);
    expect(data).toEqual([]);
  });

  it("rejects a student deleting a subject", async () => {
    await catalog.createSubject({}, form({ name: `Safe ${tag}` }));
    const { data } = await admin().from("subjects").select("id").eq("name", `Safe ${tag}`).single();
    session.client = student.client;
    await expect(catalog.deleteSubject({}, form({ id: data!.id }))).rejects.toThrow("REDIRECT:/dashboard");
    const still = await admin().from("subjects").select("id").eq("id", data!.id);
    expect(still.data).toHaveLength(1);
  });

  it("rejects a logged-out caller", async () => {
    session.client = anon();
    await expect(catalog.createSubject({}, form({ name: `Anon ${tag}` }))).rejects.toThrow("REDIRECT:/login");
    await expect(catalog.listSubjects()).rejects.toThrow("REDIRECT:/login");
  });

  it("rejects a student listing the catalog through admin queries", async () => {
    session.client = student.client;
    await expect(catalog.listSubjects()).rejects.toThrow("REDIRECT:/dashboard");
  });
});
