import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, createUser, deleteUser, seedQuestion, type TestUser } from "./helpers";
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

let boss: TestUser;
let student: TestUser;
let subjectName: string;
let topicName: string;
const tag = Math.random().toString(36).slice(2, 8);
const HEADER = "subject,topic,question,A,B,C,D,correct,explanation";

const upload = (csv: string, name = "q.csv") => {
  const f = new FormData();
  f.set("file", new File([csv], name, { type: "text/csv" }));
  return f;
};
const row = (n: number, over = "") => `${subjectName},${topicName},Import ${tag} ${n},a,b,c,d,${over || "B"},why`;
const imported = async () =>
  (await admin().from("questions").select("id").like("text", `Import ${tag}%`)).data ?? [];

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  const seed = await seedQuestion();
  const s = await admin().from("subjects").select("name").eq("id", seed.subjectId).single();
  const t = await admin().from("topics").select("name").eq("id", seed.topicId).single();
  subjectName = s.data!.name;
  topicName = t.data!.name;
});
afterAll(async () => {
  await admin().from("questions").delete().like("text", `Import ${tag}%`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});
beforeEach(() => {
  session.client = boss.client;
});

describe("importQuestionsCsv", () => {
  it("imports valid rows with one correct option each", async () => {
    const r = await catalog.importQuestionsCsv({}, upload(`${HEADER}\n${row(1)}\n${row(2, "d")}`));
    expect(r.message).toBe("Imported 2 question(s).");
    const { data } = await admin().from("questions").select("options(label, is_correct)").like("text", `Import ${tag}%`);
    expect(data).toHaveLength(2);
    for (const q of data!) expect(q.options.filter((o) => o.is_correct)).toHaveLength(1);
  });

  it("matches subject and topic names ignoring case", async () => {
    const csv = `${HEADER}\n${subjectName.toUpperCase()},${topicName.toLowerCase()},Import ${tag} case,a,b,c,d,a,`;
    const r = await catalog.importQuestionsCsv({}, upload(csv));
    expect(r.message).toBe("Imported 1 question(s).");
  });

  it("imports nothing and lists every problem when rows are invalid", async () => {
    const before = (await imported()).length;
    const csv = `${HEADER}\n${row(10)}\n${subjectName},${topicName},Import ${tag} 11,a,b,c,d,Z,\nNope,Nope,Import ${tag} 12,a,b,c,d,A,`;
    const r = await catalog.importQuestionsCsv({}, upload(csv));
    expect(r.error).toMatch(/Nothing was imported/);
    expect(r.details?.join("\n")).toContain("Line 3: correct must be A, B, C or D");
    expect(r.details?.join("\n")).toContain("Line 4: unknown subject/topic");
    expect((await imported()).length).toBe(before);
  });

  it("does not create missing subjects or topics", async () => {
    await catalog.importQuestionsCsv({}, upload(`${HEADER}\nBrand New,Brand New,Import ${tag} x,a,b,c,d,A,`));
    const s = await admin().from("subjects").select("id").eq("name", "Brand New");
    expect(s.data).toEqual([]);
  });

  it("rejects a file with missing columns", async () => {
    const r = await catalog.importQuestionsCsv({}, upload("subject,topic\nA,B"));
    expect(r.details?.[0]).toContain("Missing column(s)");
  });

  it("rejects a missing, empty or oversized file", async () => {
    expect((await catalog.importQuestionsCsv({}, new FormData())).error).toBe("Choose a CSV file.");
    expect((await catalog.importQuestionsCsv({}, upload(""))).error).toBe("Choose a CSV file.");
    const big = `${HEADER}\n` + "x".repeat(1_100_000);
    expect((await catalog.importQuestionsCsv({}, upload(big))).error).toMatch(/too large/);
  });

  it("rejects a student without importing anything", async () => {
    session.client = student.client;
    const before = (await imported()).length;
    await expect(catalog.importQuestionsCsv({}, upload(`${HEADER}\n${row(99)}`))).rejects.toThrow("REDIRECT:/dashboard");
    expect((await imported()).length).toBe(before);
  });
});
