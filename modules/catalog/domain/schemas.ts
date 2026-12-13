import { z } from "zod";

export const LABELS = ["A", "B", "C", "D"] as const;
export type Label = (typeof LABELS)[number];

const name = z.string().trim().min(1, "Name is required.").max(120);
const id = z.uuid("Invalid id.");

export const subjectSchema = z.object({
  name,
  sort_order: z.coerce.number().int().min(0).max(10_000).default(0),
});

export const topicSchema = z.object({ subject_id: id, name });

export const questionSchema = z
  .object({
    topic_id: id,
    text: z.string().trim().min(1, "Question text is required.").max(2000),
    explanation: z.string().trim().max(4000).default(""),
    difficulty: z.coerce.number().int().min(1).max(3).default(2),
    source: z.string().trim().max(200).nullish().transform((v) => v || null),
    exam_tag: z.string().trim().max(100).nullish().transform((v) => v || null),
    is_active: z.coerce.boolean().default(true),
    options: z
      .array(z.string().trim().min(1, "Every option needs text.").max(1000))
      .length(4, "Exactly four options are required."),
    correct: z.enum(LABELS, "Choose the correct option (A-D)."),
  })
  .strict();

export type QuestionInput = z.infer<typeof questionSchema>;

export const templateSchema = z
  .object({
    name,
    duration_minutes: z.coerce.number().int().min(1).max(600),
    total_questions: z.coerce.number().int().min(1).max(500),
    negative_mark: z.coerce.number().min(0).max(5).default(0.25),
    required_plan: z.enum(["free", "paid"]),
    is_published: z.coerce.boolean().default(false),
    subject_mix: z.record(id, z.coerce.number().int().min(1)),
  })
  .superRefine((t, ctx) => {
    const problem = checkSubjectMix(t.subject_mix, t.total_questions);
    if (problem) ctx.addIssue({ code: "custom", path: ["subject_mix"], message: problem });
  });

export type TemplateInput = z.infer<typeof templateSchema>;

/** Returns an error message, or null when the mix is valid. */
export function checkSubjectMix(mix: Record<string, number>, total: number): string | null {
  const entries = Object.values(mix);
  if (entries.length === 0) return "Add at least one subject.";
  if (entries.some((n) => !Number.isInteger(n) || n < 1)) return "Each subject count must be a whole number of at least 1.";
  const sum = entries.reduce((a, b) => a + b, 0);
  return sum === total ? null : `Subject counts add up to ${sum}, but total questions is ${total}.`;
}
