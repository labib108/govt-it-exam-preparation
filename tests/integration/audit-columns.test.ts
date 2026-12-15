import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, createUser, deleteUser, type TestUser } from "./helpers";

let boss: TestUser;
let student: TestUser;
const tag = Math.random().toString(36).slice(2, 8);

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
});
afterAll(async () => {
  await admin().from("subjects").delete().like("name", `Audit ${tag}%`);
  await Promise.all([deleteUser(boss.id), deleteUser(student.id)]);
});

describe("audit columns", () => {
  it("sets created_by to the logged-in admin, ignoring a spoofed value", async () => {
    const { data, error } = await boss.client
      .from("subjects")
      .insert({ name: `Audit ${tag} a`, created_by: student.id })
      .select("created_by, created_at, updated_at")
      .single();
    expect(error).toBeNull();
    expect(data?.created_by).toBe(boss.id);
    expect(data?.updated_at).toBeTruthy();
  });

  it("leaves created_by null for service-role writes", async () => {
    const { data } = await admin().from("subjects").insert({ name: `Audit ${tag} b` }).select("created_by").single();
    expect(data?.created_by).toBeNull();
  });

  it("bumps updated_at on update and keeps created_by and created_at", async () => {
    const { data: row } = await boss.client.from("subjects").insert({ name: `Audit ${tag} c` }).select().single();
    await new Promise((r) => setTimeout(r, 20));
    const { data: after } = await boss.client
      .from("subjects")
      .update({ name: `Audit ${tag} c2`, created_by: student.id })
      .eq("id", row!.id)
      .select()
      .single();
    expect(new Date(after!.updated_at).getTime()).toBeGreaterThan(new Date(row!.updated_at).getTime());
    expect(after!.created_by).toBe(boss.id);
    expect(after!.created_at).toBe(row!.created_at);
  });

  it("still blocks students from writing subjects", async () => {
    const { data } = await student.client.from("subjects").insert({ name: `Audit ${tag} d` }).select();
    expect(data ?? []).toEqual([]);
  });
});
