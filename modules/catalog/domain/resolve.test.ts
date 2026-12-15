import { describe, expect, it } from "vitest";
import type { CsvQuestionRow } from "./csv";
import { resolveRows } from "./resolve";

const row = (over: Partial<CsvQuestionRow> = {}): CsvQuestionRow => ({
  line: 2,
  subject: "ICT",
  topic: "Networking",
  text: "Q",
  options: ["a", "b", "c", "d"],
  correct: "A",
  explanation: "",
  difficulty: 2 as const,
  tag: null,
  ...over,
});
const catalog = [{ topicId: "t1", topic: "Networking", subject: "ICT" }];

describe("resolveRows", () => {
  it("maps names to topic ids ignoring case and spaces", () => {
    const r = resolveRows([row({ subject: " ict ", topic: "NETWORKING" })], catalog);
    expect(r.errors).toEqual([]);
    expect(r.resolved[0].topic_id).toBe("t1");
  });

  it("lists an unknown topic under an existing subject to be created", () => {
    const r = resolveRows([row({ line: 5, topic: "Databases" }), row({ topic: "databases" })], catalog, [{ subjectId: "s1", subject: "ICT" }]);
    expect(r.errors).toEqual([]);
    expect(r.resolved.map((x) => x.topic_id)).toEqual([null, null]);
    expect(r.newTopics).toEqual([{ subject: "ICT", topic: "Databases", newSubject: false }]);
  });

  it("flags a new subject once and links matched rows to the existing topic", () => {
    const r = resolveRows([row({ subject: "Math", topic: "A" }), row({ subject: "math", topic: "B" }), row()], catalog, [{ subjectId: "s1", subject: "ICT" }]);
    expect(r.newTopics).toEqual([
      { subject: "Math", topic: "A", newSubject: true },
      { subject: "math", topic: "B", newSubject: false },
    ]);
    expect(r.resolved[2].topic_id).toBe("t1");
  });
});
