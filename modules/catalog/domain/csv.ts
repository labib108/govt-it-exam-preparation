import { z } from "zod";
import { LABELS } from "./schemas";

export const CSV_HEADERS = ["subject", "topic", "question", "A", "B", "C", "D", "correct", "explanation"] as const;
/** Optional: files without these columns still import (difficulty 2, no tag). */
export const CSV_OPTIONAL_HEADERS = ["difficulty", "tag"] as const;
export const MAX_CSV_ROWS = 2000;

/** RFC 4180 style parser: quoted fields, escaped quotes, commas and newlines in quotes. */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else field += c;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

export type CsvQuestionRow = {
  line: number;
  subject: string;
  topic: string;
  text: string;
  options: [string, string, string, string];
  correct: (typeof LABELS)[number];
  explanation: string;
  difficulty: 1 | 2 | 3;
  tag: string | null;
};
export type CsvRowError = { line: number; message: string };
export type CsvParseResult = { rows: CsvQuestionRow[]; errors: CsvRowError[] };

const rowSchema = z.object({
  subject: z.string().trim().min(1, "subject is required").max(120),
  topic: z.string().trim().min(1, "topic is required").max(120),
  question: z.string().trim().min(1, "question is required").max(2000),
  A: z.string().trim().min(1, "option A is required").max(1000),
  B: z.string().trim().min(1, "option B is required").max(1000),
  C: z.string().trim().min(1, "option C is required").max(1000),
  D: z.string().trim().min(1, "option D is required").max(1000),
  correct: z
    .string()
    .trim()
    .toUpperCase()
    .pipe(z.enum(LABELS, "correct must be A, B, C or D")),
  explanation: z.string().trim().max(4000),
  // Blank means medium. Accepts 1-3 or easy/medium/hard.
  difficulty: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => ({ "": 2, "1": 1, "2": 2, "3": 3, easy: 1, medium: 2, hard: 3 })[v])
    .pipe(z.union([z.literal(1), z.literal(2), z.literal(3)], "difficulty must be 1, 2, 3, easy, medium or hard")),
  tag: z
    .string()
    .trim()
    .max(100, "tag is too long (max 100)")
    .transform((v) => v || null),
});

/** Validates the file shape and every row. Never throws; problems come back as errors. */
export function parseQuestionCsv(input: string): CsvParseResult {
  const table = parseCsv(input);
  if (table.length === 0) return { rows: [], errors: [{ line: 1, message: "The file is empty." }] };

  const header = table[0].map((h) => h.trim());
  const missing = CSV_HEADERS.filter((h) => !header.includes(h));
  if (missing.length > 0) {
    return { rows: [], errors: [{ line: 1, message: `Missing column(s): ${missing.join(", ")}.` }] };
  }
  if (table.length - 1 > MAX_CSV_ROWS) {
    return { rows: [], errors: [{ line: 1, message: `Too many rows (max ${MAX_CSV_ROWS}).` }] };
  }

  const rows: CsvQuestionRow[] = [];
  const errors: CsvRowError[] = [];
  table.slice(1).forEach((cells, index) => {
    const line = index + 2;
    const record = { difficulty: "", tag: "", ...Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ""])) };
    const parsed = rowSchema.safeParse(record);
    if (!parsed.success) {
      errors.push({ line, message: parsed.error.issues.map((i) => i.message).join("; ") });
      return;
    }
    const d = parsed.data;
    rows.push({
      line,
      subject: d.subject,
      topic: d.topic,
      text: d.question,
      options: [d.A, d.B, d.C, d.D],
      correct: d.correct,
      explanation: d.explanation,
      difficulty: d.difficulty,
      tag: d.tag,
    });
  });
  return { rows, errors };
}
