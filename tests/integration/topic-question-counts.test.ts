import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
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
vi.mock("@/shared/supabase/admin", async () => {
  const { admin } = await import("./helpers");
  return { createAdminSupabase: () => admin() };
});

const catalog = await import("@/modules/catalog");
const { parseListParams } = await import("@/shared/utils/list-params");

let boss: TestUser;
let student: TestUser;
let seed: Awaited<ReturnType<typeof seedQuestion>>;
let emptyTopicId: string;

beforeAll(async () => {
  [boss, student] = await Promise.all([createUser("admin"), createUser("student")]);
  seed = await seedQuestion();
  const svc = admin();
  await svc.from("questions").insert({ topic_id: seed.topicId, text: `Second ${seed.topicId}`, explanation: "x" });
  const { data } = await svc.from("topics").insert({ subject_id: seed.subjectId, name: `Empty ${seed.topicId}` }).select("id").single();
  emptyTopicId = data!.id;
});
afterAll(async () => {
  await admin().from("subjects").delete().eq("id", seed.subjectId);
  await Promise.all([deleteUser(boss.id), deleteUser(student.id)]);
});

describe("topic question counts", () => {
  it("counts the questions in each topic, zero when none", async () => {
    session.client = boss.client;
    const params = parseListParams({}, catalog.TOPIC_LIST as never);
    const counts = await catalog.countQuestionsByTopic();
    expect(counts.get(seed.topicId)).toBe(2);
    expect(counts.get(emptyTopicId)).toBe(0);
    const { rows } = await catalog.pageTopics({ ...params, pageSize: 1000 });
    expect(rows.find((r) => r.id === seed.topicId)?.questions).toBe(2);
  });

  it("refuses a student", async () => {
    session.client = student.client;
    await expect(catalog.countQuestionsByTopic()).rejects.toThrow();
  });
});
