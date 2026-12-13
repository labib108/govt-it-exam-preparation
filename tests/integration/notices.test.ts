import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, anon, createUser, deleteUser, seedQuestion, type TestUser } from "./helpers";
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
vi.mock("@/shared/supabase/admin", async () => {
  const { admin } = await import("./helpers");
  return { createAdminSupabase: () => admin() };
});

const catalog = await import("@/modules/catalog");

let boss: TestUser;
let student: TestUser;
const tag = Math.random().toString(36).slice(2, 8);
const slug = (s: string) => `${s}-${tag}`;

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.set(k, v));
  return f;
};
const saved = async (fields: Record<string, string>) => {
  session.client = boss.client;
  await expect(catalog.saveNotice({}, form(fields))).rejects.toThrow("REDIRECT:/admin/notices");
};

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
});
afterAll(async () => {
  await admin().from("notices").delete().like("slug", `%${tag}`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});

describe("notices: who can write", () => {
  it("lets an admin create, edit and delete a notice", async () => {
    await saved({ title: "First", slug: slug("first"), body: "Hello", is_published: "on" });
    const { data } = await admin().from("notices").select("*").eq("slug", slug("first")).single();
    expect(data).toMatchObject({ title: "First", is_published: true });

    await saved({ id: data!.id, title: "First v2", slug: slug("first"), body: "Hello again" });
    const edited = (await admin().from("notices").select("*").eq("id", data!.id).single()).data!;
    expect(edited).toMatchObject({ title: "First v2", is_published: false });

    session.client = boss.client;
    await expect(catalog.deleteNotice({}, form({ id: data!.id }))).rejects.toThrow("REDIRECT:/admin/notices");
    expect((await admin().from("notices").select("id").eq("id", data!.id)).data).toEqual([]);
  });

  it("makes the web address from the title when it is blank", async () => {
    await saved({ title: `Auto ${tag}`, slug: "", body: "x" });
    const { data } = await admin().from("notices").select("slug").eq("slug", `auto-${tag}`).maybeSingle();
    expect(data).not.toBeNull();
  });

  it("rejects a duplicate web address with a message", async () => {
    await saved({ title: "Dup", slug: slug("dup"), body: "x" });
    session.client = boss.client;
    const result = await catalog.saveNotice({}, form({ title: "Dup 2", slug: slug("dup"), body: "y" }));
    expect(result.error).toMatch(/already uses this web address/);
  });

  it("rejects bad input", async () => {
    session.client = boss.client;
    expect((await catalog.saveNotice({}, form({ title: "", slug: "", body: "x" }))).error).toBeTruthy();
    expect((await catalog.saveNotice({}, form({ title: "T", slug: "Bad Slug", body: "x" }))).error).toBeTruthy();
    expect((await catalog.saveNotice({}, form({ id: "nope", title: "T", body: "x" }))).error).toBe("Invalid notice id.");
  });

  it("sends a student calling the admin actions away, and nothing is written", async () => {
    session.client = student.client;
    await expect(catalog.saveNotice({}, form({ title: "Hack", slug: slug("hack"), body: "x" }))).rejects.toThrow(
      "REDIRECT:/dashboard",
    );
    await expect(catalog.deleteNotice({}, form({ id: "00000000-0000-4000-8000-000000000000" }))).rejects.toThrow(
      "REDIRECT:/dashboard",
    );
    await expect(catalog.listNotices()).rejects.toThrow("REDIRECT:/dashboard");
    expect((await admin().from("notices").select("id").eq("slug", slug("hack"))).data).toEqual([]);
  });

  it("blocks a student at the database too", async () => {
    const insert = await student.client.from("notices").insert({ title: "T", slug: slug("direct"), body: "x", is_published: true });
    expect(insert.error).not.toBeNull();
    const { data } = await admin().from("notices").insert({ title: "T", slug: slug("owned"), body: "x" }).select("id").single();
    await student.client.from("notices").update({ title: "Changed" }).eq("id", data!.id);
    await student.client.from("notices").delete().eq("id", data!.id);
    const row = (await admin().from("notices").select("title").eq("id", data!.id).single()).data!;
    expect(row.title).toBe("T");
  });
});

describe("notices: who can read", () => {
  beforeAll(async () => {
    await admin().from("notices").insert([
      { title: "Public one", slug: slug("pub"), body: "visible", is_published: true },
      { title: "Draft one", slug: slug("draft"), body: "secret", is_published: false },
    ]);
  });

  it("shows a student published notices only", async () => {
    const { data } = await student.client.from("notices").select("slug").like("slug", `%${tag}`);
    const slugs = data!.map((r) => r.slug);
    expect(slugs).toContain(slug("pub"));
    expect(slugs).not.toContain(slug("draft"));
  });

  it("gives a logged-out visitor no direct access", async () => {
    const { data, error } = await anon().from("notices").select("slug");
    expect(error !== null || data!.length === 0).toBe(true);
  });

  it("public queries return published notices only", async () => {
    const list = await catalog.listPublishedNotices();
    const slugs = list.map((n) => n.slug);
    expect(slugs).toContain(slug("pub"));
    expect(slugs).not.toContain(slug("draft"));
    expect(Object.keys(list[0]).sort()).toEqual(["body", "created_at", "slug", "title"]);
  });

  it("a draft or a malformed address is not found", async () => {
    expect(await catalog.getPublishedNotice(slug("draft"))).toBeNull();
    expect(await catalog.getPublishedNotice("../etc")).toBeNull();
    expect(await catalog.getPublishedNotice(slug("pub"))).toMatchObject({ title: "Public one" });
  });
});

describe("public syllabus", () => {
  it("lists subjects with topic names only", async () => {
    const q = await seedQuestion();
    const syllabus = await catalog.listSyllabus();
    const subject = syllabus.find((s) => s.id === q.subjectId)!;
    expect(subject.topics.map((t) => t.id)).toEqual([q.topicId]);
    expect(Object.keys(subject).sort()).toEqual(["id", "name", "topics"]);
    expect(JSON.stringify(syllabus)).not.toMatch(/is_correct|explanation/);
  });
});
