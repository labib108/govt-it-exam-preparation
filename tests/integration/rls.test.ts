import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  admin,
  anon,
  createUser,
  deleteUser,
  seedAttempt,
  seedQuestion,
  seedTemplate,
  type TestUser,
} from "./helpers";

let alice: TestUser;
let bob: TestUser;
let boss: TestUser;
let q: Awaited<ReturnType<typeof seedQuestion>>;
let other: Awaited<ReturnType<typeof seedQuestion>>;
let templateId: string;
let draftTemplateId: string;
let aliceAttempt: string;

beforeAll(async () => {
  [alice, bob, boss] = await Promise.all([
    createUser("student"),
    createUser("student"),
    createUser("admin"),
  ]);
  q = await seedQuestion();
  other = await seedQuestion();
  templateId = await seedTemplate(q.subjectId, true);
  draftTemplateId = await seedTemplate(q.subjectId, false);
  aliceAttempt = await seedAttempt({
    userId: alice.id,
    templateId,
    questionId: q.questionId,
  });
});

afterAll(async () => {
  await Promise.all([alice, bob, boss].map((u) => deleteUser(u.id)));
});

describe("profiles", () => {
  it("creates a student/free profile on signup", async () => {
    const { data } = await admin().from("profiles").select("*").eq("id", alice.id).single();
    expect(data).toMatchObject({ role: "student", plan: "free", name: "Test User" });
  });

  it("lets a student read only their own profile", async () => {
    const { data } = await alice.client.from("profiles").select("id");
    expect(data).toEqual([{ id: alice.id }]);
  });

  it("lets an admin read all profiles", async () => {
    const { data } = await boss.client.from("profiles").select("id").in("id", [alice.id, bob.id]);
    expect(data).toHaveLength(2);
  });

  it("lets a student change their own name", async () => {
    const { error } = await alice.client.from("profiles").update({ name: "Alice" }).eq("id", alice.id);
    expect(error).toBeNull();
    const { data } = await admin().from("profiles").select("name").eq("id", alice.id).single();
    expect(data?.name).toBe("Alice");
  });

  it("rejects a student changing their own role", async () => {
    const { error } = await alice.client.from("profiles").update({ role: "admin" }).eq("id", alice.id);
    expect(error).not.toBeNull();
    const { data } = await admin().from("profiles").select("role").eq("id", alice.id).single();
    expect(data?.role).toBe("student");
  });

  it("rejects a student changing their own plan", async () => {
    const { error } = await alice.client.from("profiles").update({ plan: "paid" }).eq("id", alice.id);
    expect(error).not.toBeNull();
    const { data } = await admin().from("profiles").select("plan").eq("id", alice.id).single();
    expect(data?.plan).toBe("free");
  });

  it("does not let a student update another user's profile", async () => {
    await alice.client.from("profiles").update({ name: "Hacked" }).eq("id", bob.id);
    const { data } = await admin().from("profiles").select("name").eq("id", bob.id).single();
    expect(data?.name).toBe("Test User");
  });

  it("hides profiles from logged-out visitors", async () => {
    const { data, error } = await anon().from("profiles").select("id");
    expect(error !== null || data?.length === 0).toBe(true);
  });
});

describe("catalog", () => {
  it("lets a student read subjects and topics", async () => {
    const subjects = await alice.client.from("subjects").select("id").eq("id", q.subjectId);
    const topics = await alice.client.from("topics").select("id").eq("id", q.topicId);
    expect(subjects.data).toHaveLength(1);
    expect(topics.data).toHaveLength(1);
  });

  it("rejects a student writing a subject", async () => {
    const { error } = await alice.client.from("subjects").insert({ name: "Nope" });
    expect(error).not.toBeNull();
  });

  it("rejects a student writing a question", async () => {
    const { error } = await alice.client
      .from("questions")
      .insert({ topic_id: q.topicId, text: "Nope" });
    expect(error).not.toBeNull();
  });

  it("does not let a student update or delete a question", async () => {
    await alice.client.from("questions").update({ text: "Hacked" }).eq("id", q.questionId);
    await alice.client.from("questions").delete().eq("id", q.questionId);
    const { data } = await admin().from("questions").select("text").eq("id", q.questionId).single();
    expect(data?.text).toMatch(/^Question /);
  });

  it("gives a student no direct access to questions", async () => {
    const { data } = await alice.client.from("questions").select("id").eq("id", q.questionId);
    expect(data).toEqual([]);
  });

  it("gives a student no direct access to options (is_correct stays hidden)", async () => {
    const { data } = await alice.client.from("options").select("id, is_correct").eq("question_id", q.questionId);
    expect(data).toEqual([]);
  });

  it("rejects a student writing an exam template", async () => {
    const { error } = await alice.client.from("exam_templates").insert({
      name: "Nope",
      duration_minutes: 60,
      total_questions: 1,
      subject_mix: {},
    });
    expect(error).not.toBeNull();
  });

  it("lets an admin write and read the whole catalog", async () => {
    const tag = Math.random().toString(36).slice(2);
    const subject = await boss.client.from("subjects").insert({ name: `Admin ${tag}` }).select().single();
    expect(subject.error).toBeNull();
    const read = await boss.client.from("options").select("id, is_correct").eq("question_id", q.questionId);
    expect(read.data).toHaveLength(4);
    await admin().from("subjects").delete().eq("name", `Admin ${tag}`);
  });

  it("rejects two correct options on one question", async () => {
    const { error } = await admin()
      .from("options")
      .update({ is_correct: true })
      .eq("id", q.optionIds.A);
    expect(error).not.toBeNull();
  });
});

describe("exam templates", () => {
  it("shows students published templates only", async () => {
    const { data } = await alice.client
      .from("exam_templates")
      .select("id")
      .in("id", [templateId, draftTemplateId]);
    expect(data).toEqual([{ id: templateId }]);
  });

  it("shows admins drafts too", async () => {
    const { data } = await boss.client
      .from("exam_templates")
      .select("id")
      .in("id", [templateId, draftTemplateId]);
    expect(data).toHaveLength(2);
  });

  const kindRow = (kind: string, config: object) => ({
    name: `Kind ${kind}`,
    duration_minutes: 15,
    total_questions: 5,
    kind,
    config,
  });

  it("rejects a student writing a topic-wise template", async () => {
    const { error } = await alice.client
      .from("exam_templates")
      .insert(kindRow("topic_wise", { topic_id: q.topicId }));
    expect(error).not.toBeNull();
  });

  it("rejects a student changing the kind of a published template", async () => {
    await alice.client.from("exam_templates").update({ kind: "topic_wise" }).eq("id", templateId);
    const { data } = await admin().from("exam_templates").select("kind").eq("id", templateId).single();
    expect(data?.kind).toBe("legacy_mix");
  });

  it("lets an admin save each template kind", async () => {
    const rows = [
      kindRow("topic_wise", { topic_id: q.topicId }),
      kindRow("subject_random", { subject_id: q.subjectId }),
      kindRow("subject_custom", { subject_id: q.subjectId, topic_counts: { [q.topicId]: 5 } }),
    ];
    for (const row of rows) {
      const { data, error } = await boss.client.from("exam_templates").insert(row).select("id").single();
      expect(error).toBeNull();
      await admin().from("exam_templates").delete().eq("id", data?.id);
    }
  });

  it("rejects a template whose config does not fit its kind", async () => {
    const bad = [
      kindRow("subject_custom", {}),
      kindRow("subject_custom", { subject_id: q.subjectId }),
      kindRow("mystery", {}),
    ];
    for (const row of bad) {
      const { error } = await boss.client.from("exam_templates").insert(row);
      expect(error).not.toBeNull();
    }
  });

  it("accepts topic-wise and subject-random templates with an empty config", async () => {
    for (const kind of ["topic_wise", "subject_random"]) {
      const { error } = await boss.client.from("exam_templates").insert(kindRow(kind, {}));
      expect(error).toBeNull();
    }
  });
});

describe("attempts and attempt_questions", () => {
  it("lets a student read their own attempt and its questions", async () => {
    const attempts = await alice.client.from("attempts").select("id").eq("id", aliceAttempt);
    const aq = await alice.client.from("attempt_questions").select("id").eq("attempt_id", aliceAttempt);
    expect(attempts.data).toHaveLength(1);
    expect(aq.data).toHaveLength(1);
  });

  it("hides another student's attempt and its questions", async () => {
    const attempts = await bob.client.from("attempts").select("id").eq("id", aliceAttempt);
    const aq = await bob.client.from("attempt_questions").select("id").eq("attempt_id", aliceAttempt);
    expect(attempts.data).toEqual([]);
    expect(aq.data).toEqual([]);
  });

  it("lets an admin read any attempt", async () => {
    const { data } = await boss.client.from("attempts").select("id").eq("id", aliceAttempt);
    expect(data).toHaveLength(1);
  });

  it("rejects a student creating an attempt", async () => {
    const { error } = await alice.client.from("attempts").insert({
      user_id: alice.id,
      template_id: templateId,
      ends_at: new Date(Date.now() + 3_600_000).toISOString(),
    });
    expect(error).not.toBeNull();
  });

  it("rejects a student extending ends_at or editing score", async () => {
    const extend = await alice.client
      .from("attempts")
      .update({ ends_at: new Date(Date.now() + 99_000_000).toISOString() })
      .eq("id", aliceAttempt);
    const score = await alice.client.from("attempts").update({ score: 100 }).eq("id", aliceAttempt);
    expect(extend.error).not.toBeNull();
    expect(score.error).not.toBeNull();
    const { data } = await admin().from("attempts").select("score").eq("id", aliceAttempt).single();
    expect(data?.score).toBeNull();
  });

  it("rejects a student writing attempt_questions", async () => {
    const { error } = await alice.client
      .from("attempt_questions")
      .insert({ attempt_id: aliceAttempt, question_id: other.questionId, position: 2 });
    expect(error).not.toBeNull();
  });
});

describe("answers", () => {
  it("accepts an answer on own running attempt", async () => {
    const { error } = await alice.client.from("answers").insert({
      attempt_id: aliceAttempt,
      question_id: q.questionId,
      chosen_option_id: q.optionIds.A,
    });
    expect(error).toBeNull();
  });

  it("lets the student change the answer while running", async () => {
    const { error } = await alice.client
      .from("answers")
      .update({ chosen_option_id: q.optionIds.C })
      .eq("attempt_id", aliceAttempt)
      .eq("question_id", q.questionId);
    expect(error).toBeNull();
    const { data } = await admin()
      .from("answers")
      .select("chosen_option_id")
      .eq("attempt_id", aliceAttempt)
      .single();
    expect(data?.chosen_option_id).toBe(q.optionIds.C);
  });

  it("hides is_correct from the student (column not selectable)", async () => {
    const { error } = await alice.client.from("answers").select("id, is_correct");
    expect(error).not.toBeNull();
    const ok = await alice.client.from("answers").select("id, chosen_option_id");
    expect(ok.error).toBeNull();
  });

  it("rejects a student setting is_correct", async () => {
    const insert = await alice.client.from("answers").insert({
      attempt_id: aliceAttempt,
      question_id: q.questionId,
      is_correct: true,
    });
    const update = await alice.client
      .from("answers")
      .update({ is_correct: true })
      .eq("attempt_id", aliceAttempt);
    expect(insert.error).not.toBeNull();
    expect(update.error).not.toBeNull();
  });

  it("hides another student's answers", async () => {
    const { data } = await bob.client.from("answers").select("id").eq("attempt_id", aliceAttempt);
    expect(data).toEqual([]);
  });

  it("rejects an answer written to another student's attempt", async () => {
    const { error } = await bob.client.from("answers").insert({
      attempt_id: aliceAttempt,
      question_id: q.questionId,
      chosen_option_id: q.optionIds.A,
    });
    expect(error).not.toBeNull();
  });

  it("rejects an answer for a question not in the attempt", async () => {
    const { error } = await alice.client.from("answers").insert({
      attempt_id: aliceAttempt,
      question_id: other.questionId,
      chosen_option_id: other.optionIds.A,
    });
    expect(error).not.toBeNull();
  });

  it("rejects an option that belongs to a different question", async () => {
    const attempt = await seedAttempt({ userId: bob.id, templateId: await seedTemplate(q.subjectId), questionId: q.questionId });
    const { error } = await bob.client.from("answers").insert({
      attempt_id: attempt,
      question_id: q.questionId,
      chosen_option_id: other.optionIds.A,
    });
    expect(error).not.toBeNull();
  });

  it("rejects a late answer after ends_at", async () => {
    const attempt = await seedAttempt({
      userId: bob.id,
      templateId: await seedTemplate(q.subjectId),
      questionId: q.questionId,
      endsInMs: -5000,
    });
    const { error } = await bob.client.from("answers").insert({
      attempt_id: attempt,
      question_id: q.questionId,
      chosen_option_id: q.optionIds.A,
    });
    expect(error).not.toBeNull();
  });

  it("rejects an answer on a submitted attempt", async () => {
    const attempt = await seedAttempt({
      userId: bob.id,
      templateId,
      questionId: q.questionId,
      status: "submitted",
    });
    const { error } = await bob.client.from("answers").insert({
      attempt_id: attempt,
      question_id: q.questionId,
      chosen_option_id: q.optionIds.A,
    });
    expect(error).not.toBeNull();
  });

  it("ignores a client-supplied answered_at", async () => {
    const attempt = await seedAttempt({ userId: bob.id, templateId: await seedTemplate(q.subjectId), questionId: q.questionId });
    await bob.client.from("answers").insert({
      attempt_id: attempt,
      question_id: q.questionId,
      chosen_option_id: q.optionIds.A,
      answered_at: "2000-01-01T00:00:00Z",
    });
    const { data } = await admin().from("answers").select("answered_at").eq("attempt_id", attempt).maybeSingle();
    if (data) expect(new Date(data.answered_at).getFullYear()).toBeGreaterThan(2000);
  });
});
