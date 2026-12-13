"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { CheckField, SelectField, TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { saveTemplate } from "../actions/templates";
import type { Subject } from "../queries/subjects";
import type { ExamTemplate } from "../queries/templates";

const whole = (min: number, max: number) =>
  z.string().regex(/^\d+$/, "Use a whole number.").refine((v) => Number(v) >= min && Number(v) <= max, `Use ${min} to ${max}.`);

const schema = z
  .object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    duration_minutes: whole(1, 600),
    total_questions: whole(1, 500),
    negative_mark: z.string().regex(/^\d+(\.\d+)?$/, "Use a number like 0.25.").refine((v) => Number(v) <= 5, "Use 0 to 5."),
    required_plan: z.enum(["free", "paid"]),
    is_published: z.boolean(),
    mix: z.record(z.string(), z.string().regex(/^\d*$/, "Use whole numbers.")),
  })
  .superRefine((t, ctx) => {
    const sum = Object.values(t.mix).reduce((a, v) => a + Number(v || 0), 0);
    if (sum === 0) ctx.addIssue({ code: "custom", path: ["mix"], message: "Add at least one subject." });
    else if (sum !== Number(t.total_questions)) {
      ctx.addIssue({ code: "custom", path: ["mix"], message: `Subject counts add up to ${sum}, but total questions is ${t.total_questions}.` });
    }
  });
type Values = z.infer<typeof schema>;

export function TemplateForm({ subjects, template }: { subjects: Subject[]; template?: ExamTemplate }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: template?.name ?? "",
      duration_minutes: String(template?.duration_minutes ?? 60),
      total_questions: String(template?.total_questions ?? 100),
      negative_mark: String(template?.negative_mark ?? 0.25),
      required_plan: template?.required_plan ?? "free",
      is_published: template?.is_published ?? false,
      mix: Object.fromEntries(subjects.map((s) => [s.id, template?.subject_mix[s.id] ? String(template.subject_mix[s.id]) : ""])),
    },
  });
  const mix = useWatch({ control: form.control, name: "mix" });
  const total = useWatch({ control: form.control, name: "total_questions" });
  const mixErrors = form.formState.errors.mix;
  const mixError = [mixErrors?.message, mixErrors?.root?.message].find((m): m is string => typeof m === "string");
  const sum = Object.values(mix ?? {}).reduce((a, v) => a + Number(v || 0), 0);

  return (
    <ResourceForm
      form={form}
      action={saveTemplate}
      toFormData={(v) => {
        const fd = new FormData();
        if (template) fd.set("id", template.id);
        for (const key of ["name", "duration_minutes", "total_questions", "negative_mark", "required_plan"] as const) fd.set(key, v[key]);
        if (v.is_published) fd.set("is_published", "on");
        for (const [id, count] of Object.entries(v.mix)) fd.set(`mix_${id}`, count);
        return fd;
      }}
      listHref="/admin/templates"
    >
      <FormSection title="Exam">
        <TextField control={form.control} name="name" label="Name" maxLength={120} />
        <TextField control={form.control} name="duration_minutes" label="Duration (minutes)" inputMode="numeric" />
        <TextField control={form.control} name="total_questions" label="Total questions" inputMode="numeric" />
        <TextField control={form.control} name="negative_mark" label="Negative mark per wrong answer" inputMode="decimal" />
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
      </FormSection>
      <FormSection
        title="Subject mix"
        description={`Questions per subject. Leave empty to skip a subject. Now ${sum} of ${total || 0}.`}
      >
        {subjects.map((s) => (
          <TextField key={s.id} control={form.control} name={`mix.${s.id}`} label={s.name} inputMode="numeric" />
        ))}
        {mixError && (
          <p role="alert" className="text-sm text-destructive">
            {mixError}
          </p>
        )}
      </FormSection>
    </ResourceForm>
  );
}
