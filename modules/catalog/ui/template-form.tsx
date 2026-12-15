"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { CheckField, SearchableSelectField, SelectField, TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { TemplateSummary } from "./template-summary";
import { TopicCountsEditor } from "./topic-counts-editor";
import { TemplateTypePicker } from "./template-type-picker";
import { saveTemplate } from "../actions/templates";
import type { Subject, Topic } from "../queries/subjects";
import type { ExamTemplate } from "../queries/templates";

const whole = (min: number, max: number) =>
  z.string().regex(/^\d+$/, "Use a whole number.").refine((v) => Number(v) >= min && Number(v) <= max, `Use ${min} to ${max}.`);

const counts = z.record(z.string(), z.string().regex(/^\d*$/, "Use whole numbers."));
const sumOf = (c: Record<string, string>) => Object.values(c).reduce((a, v) => a + Number(v || 0), 0);

const KIND_LABELS = {
  topic_wise: "Topic wise",
  subject_random: "Subject wise, random",
  subject_custom: "Subject wise, custom",
  legacy_mix: "Old subject mix",
} as const;

const KIND_HINTS = {
  topic_wise: "The student picks one topic when starting.",
  subject_random: "The student picks a subject; the total is split across its topics.",
  subject_custom: "You fix one subject and set the count for each topic.",
  legacy_mix: "Fixed count per subject (older templates).",
} as const;

const schema = z
  .object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    kind: z.enum(["topic_wise", "subject_random", "subject_custom", "legacy_mix"]),
    duration_minutes: whole(1, 600),
    total_questions: whole(1, 500),
    negative_mark: z.string().regex(/^\d+(\.\d+)?$/, "Use a number like 0.25.").refine((v) => Number(v) <= 5, "Use 0 to 5."),
    required_plan: z.enum(["free", "paid"]),
    is_published: z.boolean(),
    subject_id: z.string(),
    topic_counts: counts,
    mix: counts,
  })
  .superRefine((t, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (t.kind === "subject_custom" && !t.subject_id) issue("subject_id", "Choose a subject.");
    if (t.kind === "subject_custom" && t.subject_id) {
      const sum = sumOf(t.topic_counts);
      if (sum === 0) issue("topic_counts", "Add at least one topic.");
      else if (sum !== Number(t.total_questions)) {
        issue("topic_counts", `Topic counts add up to ${sum}, but total questions is ${t.total_questions}.`);
      }
    }
    if (t.kind === "legacy_mix") {
      const sum = sumOf(t.mix);
      if (sum === 0) issue("mix", "Add at least one subject.");
      else if (sum !== Number(t.total_questions)) {
        issue("mix", `Subject counts add up to ${sum}, but total questions is ${t.total_questions}.`);
      }
    }
  });
type Values = z.infer<typeof schema>;

const errorText = (e: { message?: unknown; root?: { message?: unknown } } | undefined) =>
  [e?.message, e?.root?.message].find((m): m is string => typeof m === "string");

export function TemplateForm({
  subjects,
  topics,
  template,
}: {
  subjects: Subject[];
  topics: Topic[];
  template?: ExamTemplate;
}) {
  const config = (template?.config ?? {}) as { subject_id?: string; topic_counts?: Record<string, number> };
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: template?.name ?? "",
      kind: template?.kind ?? "topic_wise",
      duration_minutes: String(template?.duration_minutes ?? 60),
      total_questions: String(template?.total_questions ?? 100),
      negative_mark: String(template?.negative_mark ?? 0.25),
      required_plan: template?.required_plan ?? "free",
      is_published: template?.is_published ?? false,
      subject_id: config.subject_id ?? "",
      topic_counts: Object.fromEntries(
        topics.map((t) => [t.id, config.topic_counts?.[t.id] ? String(config.topic_counts[t.id]) : ""]),
      ),
      mix: Object.fromEntries(subjects.map((s) => [s.id, template?.subject_mix[s.id] ? String(template.subject_mix[s.id]) : ""])),
    },
  });
  const [kind, mix, total, subjectId, topicCounts, name, duration, negative, plan, published] = useWatch({
    control: form.control,
    name: [
      "kind",
      "mix",
      "total_questions",
      "subject_id",
      "topic_counts",
      "name",
      "duration_minutes",
      "negative_mark",
      "required_plan",
      "is_published",
    ],
  });
  const errors = form.formState.errors;
  const sum = sumOf(mix ?? {});
  const subjectName = new Map(subjects.map((s) => [s.id, s.name]));
  const subjectTopics = topics.filter((t) => t.subject_id === subjectId);
  const kindOptions = (Object.keys(KIND_LABELS) as (keyof typeof KIND_LABELS)[])
    .filter((k) => k !== "legacy_mix" || template?.kind === "legacy_mix")
    .map((k) => ({ value: k, label: KIND_LABELS[k], hint: KIND_HINTS[k] }));
  const sourceLabel =
    kind === "topic_wise"
      ? "Student picks topic"
      : kind === "subject_random"
        ? "Student picks subject"
        : kind === "legacy_mix"
          ? "Several"
          : (subjectName.get(subjectId) ?? "Not chosen");
  const subjectOptions = subjects.map((s) => ({ value: s.id, label: s.name }));

  return (
    <ResourceForm
      form={form}
      action={saveTemplate}
      toFormData={(v) => {
        const fd = new FormData();
        if (template) fd.set("id", template.id);
        for (const key of ["name", "kind", "duration_minutes", "total_questions", "negative_mark", "required_plan"] as const) fd.set(key, v[key]);
        if (v.is_published) fd.set("is_published", "on");
        if (v.kind === "subject_custom") {
          fd.set("subject_id", v.subject_id);
          const chosen = new Set(topics.filter((t) => t.subject_id === v.subject_id).map((t) => t.id));
          for (const [id, count] of Object.entries(v.topic_counts)) if (chosen.has(id)) fd.set(`tc_${id}`, count);
        }
        if (v.kind === "legacy_mix") for (const [id, count] of Object.entries(v.mix)) fd.set(`mix_${id}`, count);
        return fd;
      }}
      listHref="/admin/templates"
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <FormSection title="Basics" description="Name and who can take it.">
            <TextField control={form.control} name="name" label="Name" maxLength={120} placeholder="e.g. ICT mock test 1" />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                control={form.control}
                name="required_plan"
                label="Required plan"
                options={[
                  { value: "free", label: "Free" },
                  { value: "paid", label: "Paid" },
                ]}
              />
              <CheckField control={form.control} name="is_published" label="Published" description="Students can start published exams." />
            </div>
          </FormSection>
          <FormSection title="Questions" description="Questions are always drawn at random.">
            <TemplateTypePicker control={form.control} name="kind" label="Template type" options={kindOptions} />
            {kind === "subject_custom" && (
              <SearchableSelectField
                control={form.control}
                name="subject_id"
                label="Subject"
                searchPlaceholder="Search subjects…"
                options={subjectOptions}
                onValueChange={() => form.setValue("topic_counts", {})}
              />
            )}
            {(kind === "topic_wise" || kind === "subject_random") && (
              <p className="text-sm text-muted-foreground">
                {kind === "topic_wise"
                  ? "Students choose the topic on the exam card. Topics with too few questions cannot be started."
                  : "Students choose the subject on the exam card. The system splits the total across its topics."}
              </p>
            )}
          </FormSection>
          {kind === "subject_custom" && subjectId && (
            <FormSection
              title="Questions per topic"
              description={`Choose a topic and its question count; the next row appears after. Now ${sumOf(topicCounts ?? {})} of ${total || 0}.`}
            >
              <TopicCountsEditor
                key={subjectId}
                topics={subjectTopics}
                value={topicCounts ?? {}}
                onChange={(counts) => form.setValue("topic_counts", counts, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })}
              />
              {subjectTopics.length === 0 && <p className="text-sm text-muted-foreground">This subject has no topics yet.</p>}
              {errorText(errors.topic_counts) && (
                <p role="alert" className="text-sm text-destructive">
                  {errorText(errors.topic_counts)}
                </p>
              )}
            </FormSection>
          )}
          {kind === "legacy_mix" && (
            <FormSection
              title="Subject mix"
              description={`Questions per subject. Leave empty to skip a subject. Now ${sum} of ${total || 0}.`}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                {subjects.map((s) => (
                  <TextField key={s.id} control={form.control} name={`mix.${s.id}`} label={s.name} inputMode="numeric" />
                ))}
              </div>
              {errorText(errors.mix) && (
                <p role="alert" className="text-sm text-destructive">
                  {errorText(errors.mix)}
                </p>
              )}
            </FormSection>
          )}
          <FormSection title="Timing and marking">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField control={form.control} name="total_questions" label="Total questions" inputMode="numeric" />
              <TextField control={form.control} name="duration_minutes" label="Duration (minutes)" inputMode="numeric" />
              <TextField control={form.control} name="negative_mark" label="Negative mark" description="Per wrong answer." inputMode="decimal" />
            </div>
          </FormSection>
        </div>
        <TemplateSummary
          name={name}
          published={published}
          plan={plan}
          total={Number(total) || 0}
          allocated={kind === "subject_custom" ? sumOf(topicCounts ?? {}) : kind === "legacy_mix" ? sum : null}
          rows={[
            { label: "Type", value: KIND_LABELS[kind] },
            { label: "Source", value: sourceLabel },
            { label: "Questions", value: String(Number(total) || 0) },
            { label: "Duration", value: `${Number(duration) || 0} min` },
            { label: "Negative mark", value: String(Number(negative) || 0) },
          ]}
        />
      </div>
    </ResourceForm>
  );
}
