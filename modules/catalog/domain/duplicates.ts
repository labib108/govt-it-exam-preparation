/** One row returned by the `find_duplicates` SQL function. */
export type DuplicateRow = {
  row_index: number;
  kind: "existing" | "in_file";
  subject_name: string | null;
  topic_name: string | null;
  import_file_name: string | null;
  import_created_at: string | null;
  first_index: number;
};

export type DuplicateInfo = { line: number; text: string; where: string };

const day = (iso: string) => iso.slice(0, 10);

/**
 * Plain-language location of a duplicate, for the import preview.
 * `lineOf` maps the 1-based row index sent to SQL to the CSV line number.
 */
export function describeDuplicate(d: DuplicateRow, lineOf: (rowIndex: number) => number): string {
  if (d.kind === "in_file") return `Repeated from line ${lineOf(d.first_index)} of this file`;
  const place = [d.subject_name, d.topic_name].filter(Boolean).join(" › ") || "the question bank";
  const origin = d.import_file_name
    ? `imported from "${d.import_file_name}"${d.import_created_at ? ` on ${day(d.import_created_at)}` : ""}`
    : "added manually";
  return `Already in ${place} (${origin})`;
}
