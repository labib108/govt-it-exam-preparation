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

const templateBase = z.object({
  name,
  duration_minutes: z.coerce.number().int().min(1).max(600),
  total_questions: z.coerce.number().int().min(1).max(500),
  negative_mark: z.coerce.number().min(0).max(5).default(0.25),
  required_plan: z.enum(["free", "paid"]),
  is_published: z.coerce.boolean().default(false),
});

const count = z.coerce.number().int().min(1);

export const TEMPLATE_KINDS = ["topic_wise", "subject_random", "subject_custom", "legacy_mix"] as const;
export type TemplateKind = (typeof TEMPLATE_KINDS)[number];

/** One topic, N random questions. */
const topicWise = templateBase.extend({ kind: z.literal("topic_wise"), topic_id: id });
/** One subject; the total is split across its topics at random at each start. */
const subjectRandom = templateBase.extend({ kind: z.literal("subject_random"), subject_id: id });
/** One subject with a chosen count per topic. */
const subjectCustom = templateBase.extend({
  kind: z.literal("subject_custom"),
  subject_id: id,
  topic_counts: z.record(id, count),
});
/** Templates made before kinds existed: a count per subject. */
const legacyMix = templateBase.extend({ kind: z.literal("legacy_mix"), subject_mix: z.record(id, count) });

/** The row to write to `exam_templates`. */
export type TemplateRow = {
  name: string;
  duration_minutes: number;
  total_questions: number;
  negative_mark: number;
  required_plan: "free" | "paid";
  is_published: boolean;
  kind: TemplateKind;
  config: Record<string, unknown>;
  subject_mix: Record<string, number>;
};

export const templateSchema = z
  .discriminatedUnion("kind", [topicWise, subjectRandom, subjectCustom, legacyMix])
  .superRefine((t, ctx) => {
    if (t.kind === "legacy_mix") {
      const problem = checkSubjectMix(t.subject_mix, t.total_questions);
      if (problem) ctx.addIssue({ code: "custom", path: ["subject_mix"], message: problem });
    }
    if (t.kind === "subject_custom") {
      const problem = checkTopicCounts(t.topic_counts, t.total_questions);
      if (problem) ctx.addIssue({ code: "custom", path: ["topic_counts"], message: problem });
    }
  })
  .transform(({ name, duration_minutes, total_questions, negative_mark, required_plan, is_published, ...t }): TemplateRow => {
    const row = { name, duration_minutes, total_questions, negative_mark, required_plan, is_published };
    switch (t.kind) {
      case "topic_wise":
        return { ...row, kind: t.kind, config: { topic_id: t.topic_id }, subject_mix: {} };
      case "subject_random":
        return { ...row, kind: t.kind, config: { subject_id: t.subject_id }, subject_mix: {} };
      case "subject_custom":
        return {
          ...row,
          kind: t.kind,
          config: { subject_id: t.subject_id, topic_counts: t.topic_counts },
          subject_mix: {},
        };
      case "legacy_mix":
        return { ...row, kind: t.kind, config: {}, subject_mix: t.subject_mix };
    }
  });

export type TemplateInput = TemplateRow;

/** Returns an error message, or null when the topic counts are valid. */
export function checkTopicCounts(counts: Record<string, number>, total: number): string | null {
  const entries = Object.values(counts);
  if (entries.length === 0) return "Add at least one topic.";
  if (entries.some((n) => !Number.isInteger(n) || n < 1)) return "Each topic count must be a whole number of at least 1.";
  const sum = entries.reduce((a, b) => a + b, 0);
  return sum === total ? null : `Topic counts add up to ${sum}, but total questions is ${total}.`;
}

/** Returns an error message, or null when the mix is valid. */
export function checkSubjectMix(mix: Record<string, number>, total: number): string | null {
  const entries = Object.values(mix);
  if (entries.length === 0) return "Add at least one subject.";
  if (entries.some((n) => !Number.isInteger(n) || n < 1)) return "Each subject count must be a whole number of at least 1.";
  const sum = entries.reduce((a, b) => a + b, 0);
  return sum === total ? null : `Subject counts add up to ${sum}, but total questions is ${total}.`;
}
