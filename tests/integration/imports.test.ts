import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anon, createUser, deleteUser, seedAttempt, seedQuestion, seedTemplate, type TestUser } from "./helpers";

let boss: TestUser;
let student: TestUser;
let a: Awaited<ReturnType<typeof seedQuestion>>; // topic A
let b: Awaited<ReturnType<typeof seedQuestion>>; // topic B (another subject)
const tag = randomUUID().slice(0, 8);
const importIds: string[] = [];

const row = (n: string, topicId = a.topicId, over: Record<string, unknown> = {}) => ({
  topic_id: topicId,
  text: `Imp ${tag} ${n}`,
  explanation: "e",
  options: ["a", "b", "c", "d"],
  correct: "B",
  ...over,
});

async function runImport(rows: unknown[], file = `file-${tag}.csv`, client = boss.client) {
  const res = await client.rpc("import_questions", { p_file_name: file, p_total_rows: rows.length, p_rows: rows });
  if (res.data?.import_id) importIds.push(res.data.import_id);
  return res;
}
const questionsOf = async (importId: string) =>
  (await admin().from("questions").select("id, text, import_id").eq("import_id", importId)).data ?? [];

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  [a, b] = [await seedQuestion(), await seedQuestion()];
});
afterAll(async () => {
  await admin().from("questions").delete().like("text", `%${tag}%`);
  await admin().from("imports").delete().like("file_name", `%${tag}%`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});

describe("import_questions", () => {
  it("records the import and stamps import_id on every new question", async () => {
    const { data, error } = await runImport([row("1"), row("2")]);
    expect(error).toBeNull();
    expect(data).toMatchObject({ imported: 2, duplicates: 0 });
    const rec = await admin().from("imports").select("*").eq("id", data.import_id).single();
    expect(rec.data).toMatchObject({ file_name: `file-${tag}.csv`, total_rows: 2, imported_count: 2, duplicate_count: 0, status: "active", created_by: boss.id });
    expect(await questionsOf(data.import_id)).toHaveLength(2);
  });

  it("saves difficulty and exam tag, and defaults to 2 and none when absent", async () => {
    const { data } = await runImport([row("t1", a.topicId, { difficulty: 3, exam_tag: "BB AD 2024" }), row("t2")]);
    const saved = (await admin().from("questions").select("text, difficulty, exam_tag").eq("import_id", data.import_id)).data ?? [];
    const by = (n: string) => saved.find((q) => q.text.endsWith(` ${n}`));
    expect(by("t1")).toMatchObject({ difficulty: 3, exam_tag: "BB AD 2024" });
    expect(by("t2")).toMatchObject({ difficulty: 2, exam_tag: null });
  });

  it("skips a duplicate of any question in the bank, in another topic, ignoring case and spacing", async () => {
    const existing = (await admin().from("questions").select("text").eq("id", b.questionId).single()).data!.text;
    const messy = `  ${existing.toUpperCase().replace(" ", "   ")} `;
    const { data } = await runImport([row("3"), row("dupe", a.topicId, { text: messy })]);
    expect(data).toMatchObject({ imported: 1, duplicates: 1 });
    const rec = await admin().from("imports").select("total_rows, imported_count, duplicate_count").eq("id", data.import_id).single();
    expect(rec.data).toEqual({ total_rows: 2, imported_count: 1, duplicate_count: 1 });
  });

  it("adds later batches to the same import when given its id", async () => {
    const first = await runImport([row("b1"), row("b2")]);
    const next = await boss.client.rpc("import_questions", {
      p_file_name: `file-${tag}.csv`,
      p_total_rows: 4,
      p_rows: [row("b3"), row("b1")],
      p_import_id: first.data.import_id,
    });
    expect(next.error).toBeNull();
    expect(next.data).toMatchObject({ import_id: first.data.import_id, imported: 1, duplicates: 1 });
    const rec = await admin().from("imports").select("imported_count, duplicate_count").eq("id", first.data.import_id).single();
    expect(rec.data).toEqual({ imported_count: 3, duplicate_count: 1 });
    expect(await questionsOf(first.data.import_id)).toHaveLength(3);
  });

  it("refuses a batch for an import that was undone", async () => {
    const first = await runImport([row("u1")]);
    await boss.client.rpc("undo_import", { p_import_id: first.data.import_id });
    const next = await boss.client.rpc("import_questions", {
      p_file_name: `file-${tag}.csv`,
      p_total_rows: 2,
      p_rows: [row("u2")],
      p_import_id: first.data.import_id,
    });
    expect(next.error).not.toBeNull();
  });

  it("skips a duplicate of a question from an earlier import", async () => {
    const first = await runImport([row("4")]);
    const second = await runImport([row("4", b.topicId)], `second-${tag}.csv`);
    expect(first.data.imported).toBe(1);
    expect(second.data).toMatchObject({ imported: 0, duplicates: 1 });
    expect(await questionsOf(second.data.import_id)).toEqual([]);
  });

  it("skips a repeat inside the same file and keeps the first", async () => {
    const { data } = await runImport([row("5"), row("5", b.topicId)]);
    expect(data).toMatchObject({ imported: 1, duplicates: 1 });
    const qs = await questionsOf(data.import_id);
    expect(qs).toHaveLength(1);
  });

  it("saves nothing, not even the history row, when a row is invalid", async () => {
    const file = `rollback-${tag}.csv`;
    const { error } = await runImport([row("6"), row("7", a.topicId, { correct: "Z" })], file);
    expect(error).not.toBeNull();
    expect((await admin().from("questions").select("id").like("text", `Imp ${tag} 6`)).data).toEqual([]);
    expect((await admin().from("imports").select("id").eq("file_name", file)).data).toEqual([]);
  });

  it("rejects a student and a logged-out caller", async () => {
    expect((await runImport([row("8")], `student-${tag}.csv`, student.client)).error).not.toBeNull();
    expect((await runImport([row("9")], `anon-${tag}.csv`, anon())).error).not.toBeNull();
    expect((await admin().from("questions").select("id").like("text", `Imp ${tag} 8`)).data).toEqual([]);
  });
});

describe("find_duplicates", () => {
  it("shows where an existing question lives, including its import", async () => {
    const imp = await runImport([row("10")], `where-${tag}.csv`);
    const rows = [{ text: "brand new question " + tag }, { text: `IMP ${tag} 10` }, { text: (await admin().from("questions").select("text").eq("id", a.questionId).single()).data!.text }];
    const { data, error } = await boss.client.rpc("find_duplicates", { p_rows: rows });
    expect(error).toBeNull();
    expect(data).toHaveLength(2);

    const fromImport = data.find((d: { row_index: number }) => d.row_index === 2);
    expect(fromImport).toMatchObject({ kind: "existing", import_id: imp.data.import_id, import_file_name: `where-${tag}.csv` });
    expect(fromImport.subject_name).toMatch(/^Subject /);
    expect(fromImport.topic_name).toMatch(/^Topic /);

    const manual = data.find((d: { row_index: number }) => d.row_index === 3);
    expect(manual).toMatchObject({ kind: "existing", question_id: a.questionId, import_id: null, import_file_name: null });
  });

  it("flags a repeat inside the file with the first line", async () => {
    const rows = [{ text: `Same ${tag}` }, { text: "other" + tag }, { text: `same   ${tag}` }];
    const { data } = await boss.client.rpc("find_duplicates", { p_rows: rows });
    expect(data).toHaveLength(1);
    expect(data[0]).toMatchObject({ row_index: 3, kind: "in_file", first_index: 1 });
  });

  it("reports nothing when every row is new", async () => {
    const { data } = await boss.client.rpc("find_duplicates", { p_rows: [{ text: `Unique ${tag} 1` }, { text: `Unique ${tag} 2` }] });
    expect(data).toEqual([]);
  });

  it("rejects a student", async () => {
    const { data, error } = await student.client.rpc("find_duplicates", { p_rows: [{ text: "x" }] });
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });
});

describe("undo_import", () => {
  it("deletes only that import's questions and keeps the history row", async () => {
    const keep = await runImport([row("keep")]);
    const gone = await runImport([row("gone1"), row("gone2")]);
    const manual = await seedQuestion();

    const { data, error } = await boss.client.rpc("undo_import", { p_import_id: gone.data.import_id });
    expect(error).toBeNull();
    expect(data).toBe(2);
    expect(await questionsOf(gone.data.import_id)).toEqual([]);
    expect(await questionsOf(keep.data.import_id)).toHaveLength(1);
    expect((await admin().from("questions").select("id").eq("id", manual.questionId)).data).toHaveLength(1);

    const rec = await admin().from("imports").select("status, undone_at").eq("id", gone.data.import_id).single();
    expect(rec.data?.status).toBe("undone");
    expect(rec.data?.undone_at).not.toBeNull();
  });

  it("lets the same text be imported again after an undo", async () => {
    const first = await runImport([row("again")]);
    await boss.client.rpc("undo_import", { p_import_id: first.data.import_id });
    const second = await runImport([row("again")]);
    expect(second.data).toMatchObject({ imported: 1, duplicates: 0 });
  });

  it("refuses to undo twice", async () => {
    const imp = await runImport([row("twice")]);
    expect((await boss.client.rpc("undo_import", { p_import_id: imp.data.import_id })).error).toBeNull();
    expect((await boss.client.rpc("undo_import", { p_import_id: imp.data.import_id })).error).not.toBeNull();
  });

  it("refuses to undo an import whose question is used in an attempt, deleting nothing", async () => {
    const imp = await runImport([row("used1"), row("used2")]);
    const [first] = await questionsOf(imp.data.import_id);
    const templateId = await seedTemplate(a.subjectId);
    const attemptId = await seedAttempt({ userId: student.id, templateId, questionId: first.id });

    const { error } = await boss.client.rpc("undo_import", { p_import_id: imp.data.import_id });
    expect(error?.message).toMatch(/in use/);
    expect(await questionsOf(imp.data.import_id)).toHaveLength(2);
    expect((await admin().from("imports").select("status").eq("id", imp.data.import_id).single()).data?.status).toBe("active");

    await admin().from("attempts").delete().eq("id", attemptId);
    await admin().from("exam_templates").delete().eq("id", templateId);
  });

  it("reports an unknown import", async () => {
    expect((await boss.client.rpc("undo_import", { p_import_id: randomUUID() })).error).not.toBeNull();
  });

  it("rejects a student and keeps the questions", async () => {
    const imp = await runImport([row("student-undo")]);
    const { error } = await student.client.rpc("undo_import", { p_import_id: imp.data.import_id });
    expect(error).not.toBeNull();
    expect(await questionsOf(imp.data.import_id)).toHaveLength(1);
  });
});

describe("imports table access", () => {
  it("hides import history from students", async () => {
    const { data } = await student.client.from("imports").select("id");
    expect(data).toEqual([]);
  });

  it("lets an admin read history but not delete it", async () => {
    const { data } = await boss.client.from("imports").select("id").limit(1);
    expect((data ?? []).length).toBe(1);
    const del = await boss.client.from("imports").delete().eq("id", data![0].id);
    expect(del.error).not.toBeNull();
  });

  it("stops a student writing an import or stamping import_id", async () => {
    expect((await student.client.from("imports").insert({ file_name: "x" })).error).not.toBeNull();
    const imp = await runImport([row("stamp")]);
    await student.client.from("questions").update({ import_id: null }).eq("import_id", imp.data.import_id);
    expect(await questionsOf(imp.data.import_id)).toHaveLength(1);
  });
});
