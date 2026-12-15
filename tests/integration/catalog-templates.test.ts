import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { admin, anon, createUser, deleteUser, seedQuestion, seedQuestions, type TestUser } from "./helpers";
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
let s1: Awaited<ReturnType<typeof seedQuestion>>;
let s2: Awaited<ReturnType<typeof seedQuestion>>;
const tag = Math.random().toString(36).slice(2, 8);

const form = (over: Record<string, string> = {}) => {
  const base: Record<string, string> = {
    name: `Mock ${tag}`,
    duration_minutes: "60",
    total_questions: "100",
    negative_mark: "0.25",
    required_plan: "free",
    [`mix_${s1.subjectId}`]: "60",
    [`mix_${s2.subjectId}`]: "40",
    ...over,
  };
  const f = new FormData();
  Object.entries(base).forEach(([k, v]) => f.set(k, v));
  return f;
};
const byName = async (name: string) =>
  (await admin().from("exam_templates").select("*").eq("name", name)).data ?? [];

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  [s1, s2] = [await seedQuestion(), await seedQuestion()];
});
afterAll(async () => {
  await admin().from("exam_templates").delete().like("name", `%${tag}%`);
  await Promise.all([boss, student].map((u) => deleteUser(u.id)));
});
beforeEach(() => {
  session.client = boss.client;
});

describe("template actions", () => {
  it("publishes and unpublishes a template from the list", async () => {
    await expect(catalog.saveTemplate({}, form({ name: `Toggle ${tag}` }))).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`Toggle ${tag}`);
    expect(await catalog.setTemplatePublished(t.id, true)).toEqual({ message: "Template published." });
    expect((await byName(`Toggle ${tag}`))[0].is_published).toBe(true);
    expect(await catalog.setTemplatePublished(t.id, false)).toEqual({ message: "Template unpublished." });
    expect((await byName(`Toggle ${tag}`))[0].is_published).toBe(false);
  });

  it("rejects publishing with an invalid id", async () => {
    expect(await catalog.setTemplatePublished("nope", true)).toEqual({ error: "Invalid template." });
  });

  it("reports an error when the template does not exist", async () => {
    const r = await catalog.setTemplatePublished("00000000-0000-4000-8000-000000000000", true);
    expect(r.error).toBeTruthy();
  });

  it("blocks a student from publishing a template", async () => {
    await expect(catalog.saveTemplate({}, form({ name: `Locked ${tag}` }))).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`Locked ${tag}`);
    session.client = student.client;
    await expect(catalog.setTemplatePublished(t.id, true)).rejects.toThrow();
    expect((await byName(`Locked ${tag}`))[0].is_published).toBe(false);
  });

  it("saves a template whose subject mix adds up to the total", async () => {
    await expect(catalog.saveTemplate({}, form())).rejects.toThrow("REDIRECT:/admin/templates");
    const [t] = await byName(`Mock ${tag}`);
    expect(t.subject_mix).toEqual({ [s1.subjectId]: 60, [s2.subjectId]: 40 });
    expect(t.is_published).toBe(false);
    expect(Number(t.negative_mark)).toBe(0.25);
  });

  it("edits a template and can publish it", async () => {
    const [t] = await byName(`Mock ${tag}`);
    const f = form({ id: t.id, name: `Mock ${tag}`, is_published: "on", required_plan: "paid" });
    await expect(catalog.saveTemplate({}, f)).rejects.toThrow("REDIRECT:/admin/templates");
    const [after] = await byName(`Mock ${tag}`);
    expect(after.is_published).toBe(true);
    expect(after.required_plan).toBe("paid");
  });

  it("rejects a mix that does not add up", async () => {
    const r = await catalog.saveTemplate({}, form({ name: `Bad ${tag}`, [`mix_${s2.subjectId}`]: "30" }));
    expect(r.error).toContain("add up to 90");
    expect(await byName(`Bad ${tag}`)).toEqual([]);
  });

  it("rejects an empty mix, an unknown subject and bad plan", async () => {
    const empty = form({ name: `Empty ${tag}`, [`mix_${s1.subjectId}`]: "", [`mix_${s2.subjectId}`]: "" });
    expect((await catalog.saveTemplate({}, empty)).error).toBeTruthy();
    const unknown = form({ name: `Unknown ${tag}`, mix_11111111_1111_4111_8111_111111111111: "1", total_questions: "101" });
    expect((await catalog.saveTemplate({}, unknown)).error).toBeTruthy();
    const unknownOk = form({ name: `Unknown2 ${tag}`, [`mix_11111111-1111-4111-8111-111111111111`]: "10", total_questions: "110" });
    expect((await catalog.saveTemplate({}, unknownOk)).error).toBe("The mix contains an unknown subject.");
    expect((await catalog.saveTemplate({}, form({ name: `Plan ${tag}`, required_plan: "gold" }))).error).toBeTruthy();
    expect(await byName(`Unknown2 ${tag}`)).toEqual([]);
  });

  it("lists and reads templates for an admin", async () => {
    const list = await catalog.listTemplates();
    expect(list.some((t) => t.name === `Mock ${tag}`)).toBe(true);
    const [t] = await byName(`Mock ${tag}`);
    expect((await catalog.getTemplate(t.id))?.total_questions).toBe(100);
  });

  it("refuses to delete a template that has attempts", async () => {
    const [t] = await byName(`Mock ${tag}`);
    const att = await admin()
      .from("attempts")
      .insert({ user_id: student.id, template_id: t.id, ends_at: new Date(Date.now() + 60000).toISOString() })
      .select("id")
      .single();
    const f = new FormData();
    f.set("id", t.id);
    expect((await catalog.deleteTemplate({}, f)).error).toMatch(/Unpublish/);
    await admin().from("attempts").delete().eq("id", att.data!.id);
    await expect(catalog.deleteTemplate({}, f)).rejects.toThrow("REDIRECT:/admin/templates");
    expect(await byName(`Mock ${tag}`)).toEqual([]);
  });

  it("rejects a student and a logged-out caller", async () => {
    session.client = student.client;
    await expect(catalog.saveTemplate({}, form({ name: `Student ${tag}` }))).rejects.toThrow("REDIRECT:/dashboard");
    await expect(catalog.listTemplates()).rejects.toThrow("REDIRECT:/dashboard");
    expect(await byName(`Student ${tag}`)).toEqual([]);
    session.client = anon();
    await expect(catalog.saveTemplate({}, form({ name: `Anon ${tag}` }))).rejects.toThrow("REDIRECT:/login");
  });
});

describe("template kinds", () => {
  let k1: Awaited<ReturnType<typeof seedQuestion>>;
  let k2: Awaited<ReturnType<typeof seedQuestion>>;
  let secondTopicId: string;

  beforeAll(async () => {
    k1 = await seedQuestion();
    k2 = await seedQuestion();
    await seedQuestions(k1.topicId, 9); // k1 topic: 10 active questions
    const topic = await admin()
      .from("topics")
      .insert({ subject_id: k1.subjectId, name: `Second ${tag}` })
      .select("id")
      .single();
    secondTopicId = topic.data?.id as string;
    await seedQuestions(secondTopicId, 5);
  });

  const kindForm = (name: string, over: Record<string, string>) => {
    const f = new FormData();
    const base: Record<string, string> = {
      name: `${name} ${tag}`,
      duration_minutes: "15",
      total_questions: "5",
      required_plan: "free",
      ...over,
    };
    Object.entries(base).forEach(([k, v]) => f.set(k, v));
    return f;
  };
  const save = (name: string, over: Record<string, string>) => catalog.saveTemplate({}, kindForm(name, over));

  it("saves a topic-wise template without binding a topic", async () => {
    await expect(save("Topic", { kind: "topic_wise" })).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`Topic ${tag}`);
    expect(t).toMatchObject({ kind: "topic_wise", config: {}, subject_mix: {} });
  });

  it("ignores a topic sent with a topic-wise template", async () => {
    await expect(save("TopicIgnored", { kind: "topic_wise", topic_id: k1.topicId })).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`TopicIgnored ${tag}`);
    expect(t.config).toEqual({});
  });

  it("saves a subject-random template without binding a subject", async () => {
    await expect(save("Random", { kind: "subject_random", total_questions: "12" })).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`Random ${tag}`);
    expect(t).toMatchObject({ kind: "subject_random", config: {} });
  });

  it("saves a subject-custom template whose counts add up", async () => {
    const over = {
      kind: "subject_custom",
      subject_id: k1.subjectId,
      [`tc_${k1.topicId}`]: "3",
      [`tc_${secondTopicId}`]: "2",
    };
    await expect(save("Custom", over)).rejects.toThrow("REDIRECT:");
    const [t] = await byName(`Custom ${tag}`);
    expect(t.config).toEqual({
      subject_id: k1.subjectId,
      topic_counts: { [k1.topicId]: 3, [secondTopicId]: 2 },
    });
  });

  it("rejects subject-custom counts that do not add up to the total", async () => {
    const r = await save("CustomSum", {
      kind: "subject_custom",
      subject_id: k1.subjectId,
      total_questions: "9",
      [`tc_${k1.topicId}`]: "3",
    });
    expect(r.error).toContain("add up to 3");
  });

  it("rejects a subject-custom topic from another subject", async () => {
    const r = await save("CustomWrong", {
      kind: "subject_custom",
      subject_id: k1.subjectId,
      total_questions: "2",
      [`tc_${k2.topicId}`]: "2",
    });
    expect(r.error).toContain("belong");
  });

  it("rejects a subject-custom count above what the topic holds", async () => {
    const r = await save("CustomBig", {
      kind: "subject_custom",
      subject_id: k1.subjectId,
      total_questions: "8",
      [`tc_${secondTopicId}`]: "8",
    });
    expect(r.error).toContain("asked for 8");
  });

  it("rejects an unknown kind", async () => {
    const r = await save("Mystery", { kind: "mystery" });
    expect(r.error).toBeTruthy();
  });

  it("blocks a student from saving any kind", async () => {
    session.client = student.client;
    await expect(save("Sneaky", { kind: "topic_wise", topic_id: k1.topicId })).rejects.toThrow();
    expect(await byName(`Sneaky ${tag}`)).toHaveLength(0);
  });
});
