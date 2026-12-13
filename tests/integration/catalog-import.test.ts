import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, createUser, deleteUser, seedAttempt, seedQuestion, seedTemplate, type TestUser } from "./helpers";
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
let seed: Awaited<ReturnType<typeof seedQuestion>>; // topic where we import
let other: Awaited<ReturnType<typeof seedQuestion>>; // a different subject/topic
let subjectName: string;
let topicName: string;
const tag = Math.random().toString(36).slice(2, 8);
const HEADER = "subject,topic,question,A,B,C,D,correct,explanation";

const upload = (csv: string, intent: "preview" | "import", name = `up-${tag}.csv`) => {
  const f = new FormData();
  f.set("file", new File([csv], name, { type: "text/csv" }));
  f.set("intent", intent);
  return f;
};
const row = (n: string, correct = "B") => `${subjectName},${topicName},Import ${tag} ${n},a,b,c,d,${correct},why`;
const csv = (...rows: string[]) => [HEADER, ...rows].join("\n");
const preview = (c: string, name?: string) => catalog.runCsvImport({}, upload(c, "preview", name));
const doImport = (c: string, name?: string) => catalog.runCsvImport({}, upload(c, "import", name));
const saved = async () => (await admin().from("questions").select("id, import_id").like("text", `Import ${tag}%`)).data ?? [];
const importsNamed = async (name: string) => (await admin().from("imports").select("*").eq("file_name", name)).data ?? [];

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  seed = await seedQuestion();
  other = await seedQuestion();
  subjectName = (await admin().from("subjects").select("name").eq("id", seed.subjectId).single()).data!.name;
  topicName = (await admin().from("topics").select("name").eq("id", seed.topicId).single()).data!.name;
});
afterAll(async () => {
  await admin().from("questions").delete().like("text", `Import ${tag}%`);
  await admin().from("imports").delete().like("file_name", `%${tag}%`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});
beforeEach(() => {
  session.client = boss.client;
});

describe("preview", () => {
  it("counts new rows and saves nothing", async () => {
    const r = await preview(csv(row("p1"), row("p2")), `preview-${tag}.csv`);
    expect(r.preview).toMatchObject({ fileName: `preview-${tag}.csv`, totalRows: 2, newCount: 2, duplicates: [] });
    expect(await saved()).toEqual([]);
    expect(await importsNamed(`preview-${tag}.csv`)).toEqual([]);
  });

  it("shows where a manually added duplicate lives, in another subject and topic", async () => {
    const existing = (await admin().from("questions").select("text").eq("id", other.questionId).single()).data!.text;
    const subj = (await admin().from("subjects").select("name").eq("id", other.subjectId).single()).data!.name;
    const topic = (await admin().from("topics").select("name").eq("id", other.topicId).single()).data!.name;
    const c = csv(`${subjectName},${topicName},${existing.toUpperCase()},a,b,c,d,A,`, row("p3"));
    const r = await preview(c);
    expect(r.preview?.newCount).toBe(1);
    expect(r.preview?.duplicates).toEqual([
      { line: 2, text: existing.toUpperCase(), where: `Already in ${subj} › ${topic} (added manually)` },
    ]);
  });

  it("shows the earlier import file and date for a duplicate from a previous upload", async () => {
    await doImport(csv(row("p4")), `earlier-${tag}.csv`);
    const r = await preview(csv(row("p4"), row("p5")), `later-${tag}.csv`);
    const today = new Date().toISOString().slice(0, 10);
    expect(r.preview?.duplicates).toHaveLength(1);
    expect(r.preview?.duplicates[0].where).toBe(`Already in ${subjectName} › ${topicName} (imported from "earlier-${tag}.csv" on ${today})`);
  });

  it("points a repeat inside the file at its first line", async () => {
    const r = await preview(csv(row("p6"), row("p7"), row("p6")));
    expect(r.preview?.duplicates).toEqual([
      { line: 4, text: `Import ${tag} p6`, where: "Repeated from line 2 of this file" },
    ]);
    expect(r.preview?.newCount).toBe(2);
  });

  it("lists every problem and no preview when rows are invalid", async () => {
    const c = csv(row("bad", "Z"), `Nope,Nope,Import ${tag} unk,a,b,c,d,A,`);
    const r = await preview(c);
    expect(r.preview).toBeUndefined();
    expect(r.error).toMatch(/Nothing was imported/);
    expect(r.details?.join("\n")).toContain("Line 2: correct must be A, B, C or D");
    expect(r.details?.join("\n")).toContain("Line 3: unknown subject/topic");
  });
});

describe("import", () => {
  it("saves new questions, stamps import_id and records counts", async () => {
    const name = `real-${tag}.csv`;
    const r = await doImport(csv(row("i1"), row("i2", "D")), name);
    expect(r.message).toBe("Imported 2 new question(s).");
    const [rec] = await importsNamed(name);
    expect(rec).toMatchObject({ total_rows: 2, imported_count: 2, duplicate_count: 0, status: "active", created_by: boss.id });
    const qs = (await admin().from("questions").select("import_id, options(is_correct)").like("text", `Import ${tag} i%`)).data!;
    expect(qs).toHaveLength(2);
    for (const q of qs) {
      expect(q.import_id).toBe(rec.id);
      expect(q.options.filter((o) => o.is_correct)).toHaveLength(1);
    }
  });

  it("skips duplicates, imports the rest, and reports both counts", async () => {
    const name = `mixed-${tag}.csv`;
    const r = await doImport(csv(row("i1"), row("i3"), row("i3")), name);
    expect(r.message).toBe("Imported 1 new question(s). Skipped 2 duplicate(s).");
    const [rec] = await importsNamed(name);
    expect(rec).toMatchObject({ total_rows: 3, imported_count: 1, duplicate_count: 2 });
  });

  it("does not create missing subjects or topics", async () => {
    await doImport(csv(`Brand New,Brand New,Import ${tag} x,a,b,c,d,A,`));
    expect((await admin().from("subjects").select("id").eq("name", "Brand New")).data).toEqual([]);
  });

  it("rejects bad files before saving", async () => {
    const before = (await saved()).length;
    expect((await doImport(csv(row("bad2", "Z")))).error).toMatch(/Nothing was imported/);
    expect((await doImport("subject,topic\nA,B")).details?.[0]).toContain("Missing column(s)");
    expect((await catalog.runCsvImport({}, new FormData())).error).toBe("Choose a CSV file.");
    expect((await doImport("")).error).toBe("Choose a CSV file.");
    expect((await doImport(`${HEADER}\n` + "x".repeat(1_100_000))).error).toMatch(/too large/);
    expect((await saved()).length).toBe(before);
  });

  it("rejects a student for preview and import, saving nothing", async () => {
    session.client = student.client;
    const before = (await saved()).length;
    await expect(preview(csv(row("s1")))).rejects.toThrow("REDIRECT:/dashboard");
    await expect(doImport(csv(row("s1")))).rejects.toThrow("REDIRECT:/dashboard");
    expect((await saved()).length).toBe(before);
  });
});

describe("undo and history", () => {
  const confirmForm = (id: string, confirm = true) => {
    const f = new FormData();
    f.set("id", id);
    if (confirm) f.set("confirm", "on");
    return f;
  };

  it("lists the history newest first", async () => {
    await doImport(csv(row("h1")), `hist-${tag}.csv`);
    const list = await catalog.listImports();
    expect(list[0]).toMatchObject({ file_name: `hist-${tag}.csv`, imported_count: 1, status: "active" });
  });

  it("undoes a whole import and keeps the history row", async () => {
    const name = `undo-${tag}.csv`;
    await doImport(csv(row("u1"), row("u2")), name);
    const [rec] = await importsNamed(name);
    const r = await catalog.undoImport({}, confirmForm(rec.id));
    expect(r.message).toBe("Import undone. 2 question(s) removed.");
    expect((await admin().from("questions").select("id").eq("import_id", rec.id)).data).toEqual([]);
    expect((await importsNamed(name))[0].status).toBe("undone");
    expect((await catalog.undoImport({}, confirmForm(rec.id))).error).toBe("This import was already undone.");
  });

  it("needs the confirmation box", async () => {
    await doImport(csv(row("u3")), `noconfirm-${tag}.csv`);
    const [rec] = await importsNamed(`noconfirm-${tag}.csv`);
    expect((await catalog.undoImport({}, confirmForm(rec.id, false))).error).toBe("Tick the box to confirm.");
    expect((await admin().from("questions").select("id").eq("import_id", rec.id)).data).toHaveLength(1);
  });

  it("refuses when an imported question is already used in an attempt", async () => {
    const name = `inuse-${tag}.csv`;
    await doImport(csv(row("u4")), name);
    const [rec] = await importsNamed(name);
    const q = (await admin().from("questions").select("id").eq("import_id", rec.id).single()).data!;
    const templateId = await seedTemplate(seed.subjectId);
    const attemptId = await seedAttempt({ userId: student.id, templateId, questionId: q.id });
    const r = await catalog.undoImport({}, confirmForm(rec.id));
    expect(r.error).toMatch(/already used in exam attempts/);
    expect((await admin().from("questions").select("id").eq("import_id", rec.id)).data).toHaveLength(1);
    await admin().from("attempts").delete().eq("id", attemptId);
    await admin().from("exam_templates").delete().eq("id", templateId);
  });

  it("rejects a student undoing or listing", async () => {
    await doImport(csv(row("u5")), `stud-${tag}.csv`);
    const [rec] = await importsNamed(`stud-${tag}.csv`);
    session.client = student.client;
    await expect(catalog.undoImport({}, confirmForm(rec.id))).rejects.toThrow("REDIRECT:/dashboard");
    await expect(catalog.listImports()).rejects.toThrow("REDIRECT:/dashboard");
    expect((await admin().from("questions").select("id").eq("import_id", rec.id)).data).toHaveLength(1);
  });

  it("rejects a bad id", async () => {
    expect((await catalog.undoImport({}, confirmForm("nope"))).error).toBe("Invalid import id.");
  });
});
