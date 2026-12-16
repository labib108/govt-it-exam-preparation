import { describe, expect, it } from "vitest";
import { isQuestionBankName, withoutQuestionBank } from "./question-bank";

describe("question bank subject", () => {
  it("matches the name ignoring case and spaces", () => {
    expect(isQuestionBankName(" Question BANK ")).toBe(true);
    expect(isQuestionBankName("Question Banks")).toBe(false);
    expect(isQuestionBankName(undefined)).toBe(false);
  });

  it("removes the subject and its topics from the options", () => {
    const options = {
      subjects: [
        { id: "s1", name: "ICT", questions: 5 },
        { id: "s2", name: "Question Bank", questions: 9 },
      ],
      topics: [
        { id: "t1", subject_id: "s1", name: "Networks", questions: 5 },
        { id: "t2", subject_id: "s2", name: "Set A", questions: 9 },
      ],
      subjectNames: { s1: "ICT", s2: "Question Bank" },
    };
    const out = withoutQuestionBank(options);
    expect(out.subjects.map((s) => s.id)).toEqual(["s1"]);
    expect(out.topics.map((t) => t.id)).toEqual(["t1"]);
  });
});
