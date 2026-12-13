import { describe, expect, it } from "vitest";
import { describeDuplicate, type DuplicateRow } from "./duplicates";

const base: DuplicateRow = {
  row_index: 3,
  kind: "existing",
  subject_name: "ICT",
  topic_name: "Networking",
  import_file_name: null,
  import_created_at: null,
  first_index: 3,
};
const lineOf = (i: number) => i + 1; // row 1 is CSV line 2

describe("describeDuplicate", () => {
  it("names the subject and topic and says when it was added by hand", () => {
    expect(describeDuplicate(base, lineOf)).toBe("Already in ICT › Networking (added manually)");
  });

  it("names the earlier import file and date", () => {
    const d = { ...base, import_file_name: "batch1.csv", import_created_at: "2026-12-14T08:30:00+00:00" };
    expect(describeDuplicate(d, lineOf)).toBe('Already in ICT › Networking (imported from "batch1.csv" on 2026-12-14)');
  });

  it("points at the first line for a repeat inside the file", () => {
    const d: DuplicateRow = { ...base, kind: "in_file", first_index: 1, subject_name: null, topic_name: null };
    expect(describeDuplicate(d, lineOf)).toBe("Repeated from line 2 of this file");
  });

  it("falls back when the location is unknown", () => {
    const d = { ...base, subject_name: null, topic_name: null };
    expect(describeDuplicate(d, lineOf)).toBe("Already in the question bank (added manually)");
  });
});
