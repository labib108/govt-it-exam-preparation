import { describe, expect, it } from "vitest";
import { parseCsv, parseQuestionCsv } from "./csv";

const HEADER = "subject,topic,question,A,B,C,D,correct,explanation";

describe("parseCsv", () => {
  it("handles quoted commas, escaped quotes and newlines in quotes", () => {
    const rows = parseCsv('a,"b,c","say ""hi""","line1\nline2"\n');
    expect(rows).toEqual([["a", "b,c", 'say "hi"', "line1\nline2"]]);
  });

  it("handles CRLF and a BOM", () => {
    expect(parseCsv("﻿a,b\r\nc,d\r\n")).toEqual([["a", "b"], ["c", "d"]]);
  });

  it("skips blank lines", () => {
    expect(parseCsv("a,b\n\n,\nc,d")).toEqual([["a", "b"], ["c", "d"]]);
  });
});

describe("parseQuestionCsv", () => {
  it("parses a valid row", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,Networking,What is IP?,One,Two,Three,Four,b,Because`);
    expect(r.errors).toEqual([]);
    expect(r.rows[0]).toMatchObject({
      line: 2,
      subject: "ICT",
      topic: "Networking",
      options: ["One", "Two", "Three", "Four"],
      correct: "B",
      explanation: "Because",
    });
  });

  it("defaults difficulty to 2 and tag to null when columns are missing", () => {
    const r = parseQuestionCsv(`${HEADER}
ICT,Net,Q1,1,2,3,4,A,`);
    expect(r.rows[0]).toMatchObject({ difficulty: 2, tag: null });
  });

  it("reads difficulty (number or word) and tag", () => {
    const h = `${HEADER},difficulty,tag`;
    const r = parseQuestionCsv(`${h}
ICT,Net,Q1,1,2,3,4,A,,3,BB AD 2024
ICT,Net,Q2,1,2,3,4,A,,Easy,
ICT,Net,Q3,1,2,3,4,A,,,`);
    expect(r.errors).toEqual([]);
    expect(r.rows.map((x) => [x.difficulty, x.tag])).toEqual([[3, "BB AD 2024"], [1, null], [2, null]]);
  });

  it("rejects a bad difficulty with its line number", () => {
    const r = parseQuestionCsv(`${HEADER},difficulty
ICT,Net,Q1,1,2,3,4,A,,9`);
    expect(r.errors).toEqual([{ line: 2, message: "difficulty must be 1, 2, 3, easy, medium or hard" }]);
  });

  it("accepts Bangla text", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,নেটওয়ার্ক,আইপি কী?,ক,খ,গ,ঘ,A,`);
    expect(r.errors).toEqual([]);
    expect(r.rows[0].text).toBe("আইপি কী?");
  });

  it("reports a bad correct letter with its line number", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,Net,Q1,1,2,3,4,A,\nICT,Net,Q2,1,2,3,4,E,`);
    expect(r.rows).toHaveLength(1);
    expect(r.errors).toEqual([{ line: 3, message: "correct must be A, B, C or D" }]);
  });

  it("reports an empty option", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,Net,Q,1,,3,4,A,`);
    expect(r.errors[0]).toMatchObject({ line: 2, message: "option B is required" });
  });

  it("reports missing columns", () => {
    const r = parseQuestionCsv("subject,topic\nICT,Net");
    expect(r.rows).toEqual([]);
    expect(r.errors[0].message).toContain("Missing column(s)");
  });

  it("reports an empty file", () => {
    expect(parseQuestionCsv("").errors).toEqual([{ line: 1, message: "The file is empty." }]);
  });

  it("keeps valid rows when others fail", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,Net,Q1,1,2,3,4,A,\n,,,,,,,,`);
    expect(r.rows).toHaveLength(1);
    expect(r.errors).toEqual([]);
  });

  it("treats a short row as missing fields", () => {
    const r = parseQuestionCsv(`${HEADER}\nICT,Net,Q1,1,2`);
    expect(r.errors[0].line).toBe(2);
  });
});
