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
  ...over,
});
const catalog = [{ topicId: "t1", topic: "Networking", subject: "ICT" }];

describe("resolveRows", () => {
  it("maps names to topic ids ignoring case and spaces", () => {
    const r = resolveRows([row({ subject: " ict ", topic: "NETWORKING" })], catalog);
    expect(r.errors).toEqual([]);
    expect(r.resolved[0].topic_id).toBe("t1");
  });

  it("reports an unknown subject or topic with its line and does not create it", () => {
    const r = resolveRows([row({ line: 5, topic: "Databases" })], catalog);
    expect(r.resolved).toEqual([]);
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0]).toMatchObject({ line: 5 });
    expect(r.errors[0].message).toContain("Databases");
  });

  it("does not match a topic under a different subject", () => {
    const r = resolveRows([row({ subject: "Math" })], catalog);
    expect(r.errors).toHaveLength(1);
  });
});
