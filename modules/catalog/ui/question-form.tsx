"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { CheckField, SearchableSelectField, SelectField, TextareaField, TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm, type SaveIntent } from "@/shared/ui/resource-form";
import { saveQuestion } from "../actions/questions";
import type { QuestionDetail } from "../queries/questions";
import type { Subject, Topic } from "../queries/subjects";
import { OptionsEditor, OPTION_LABELS } from "./options-editor";
import { QuestionPreview } from "./question-preview";

const option = z.string().trim().min(1, "Every option needs text.").max(1000);
const schema = z.object({
  subject_id: z.string().min(1, "Choose a subject."),
  topic_id: z.string().min(1, "Choose a topic."),
  text: z.string().trim().min(1, "Question text is required.").max(2000),
  option_A: option,
  option_B: option,
  option_C: option,
  option_D: option,
  correct: z.enum(OPTION_LABELS, "Choose the correct option."),
  difficulty: z.enum(["1", "2", "3"]),
  explanation: z.string().trim().max(4000),
  source: z.string().trim().max(200),
  exam_tag: z.string().trim().max(100),
  is_active: z.boolean(),
});
type Values = z.infer<typeof schema>;

const EMPTY = {
  subject_id: "",
  topic_id: "",
  text: "",
  option_A: "",
  option_B: "",
  option_C: "",
  option_D: "",
  difficulty: "2",
  explanation: "",
  source: "",
  exam_tag: "",
  is_active: true,
} as const;

function toValues(question: QuestionDetail | undefined, topics: Topic[]): Partial<Values> {
  if (!question) return EMPTY;
  const text = (l: string) => question.options.find((o) => o.label === l)?.text ?? "";
  return {
    subject_id: topics.find((t) => t.id === question.topic_id)?.subject_id ?? "",
    topic_id: question.topic_id,
    text: question.text,
    option_A: text("A"),
    option_B: text("B"),
    option_C: text("C"),
    option_D: text("D"),
    correct: question.options.find((o) => o.is_correct)?.label as Values["correct"],
    difficulty: String(question.difficulty) as Values["difficulty"],
    explanation: question.explanation,
    source: question.source ?? "",
    exam_tag: question.exam_tag ?? "",
    is_active: question.is_active,
  };
}

/** Create and edit form for a question, with a live preview. */
export function QuestionForm({ subjects, topics, question }: { subjects: Subject[]; topics: Topic[]; question?: QuestionDetail }) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: toValues(question, topics) });
  const subjectId = useWatch({ control: form.control, name: "subject_id" });
  const preview = useWatch({ control: form.control });

  function toFormData(v: Values, intent: SaveIntent) {
    const fd = new FormData();
    if (question) fd.set("id", question.id);
    fd.set("intent", intent);
    for (const key of ["topic_id", "text", "correct", "difficulty", "explanation", "source", "exam_tag"] as const) fd.set(key, v[key]);
    for (const l of OPTION_LABELS) fd.set(`option_${l}`, v[`option_${l}`]);
    if (v.is_active) fd.set("is_active", "on");
    return fd;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <ResourceForm
        form={form}
        action={saveQuestion}
        toFormData={toFormData}
        listHref="/admin/questions"
        submitLabel="Save question"
        anotherLabel={question ? undefined : "Save & add another"}
        onAnother={() => form.reset({ ...EMPTY, subject_id: form.getValues("subject_id"), topic_id: form.getValues("topic_id") })}
      >
        <FormSection title="Question">
          <SearchableSelectField
            control={form.control}
            name="subject_id"
            label="Subject"
            placeholder="Choose a subject"
            searchPlaceholder="Search subjects…"
            options={subjects.map((s) => ({ value: s.id, label: s.name }))}
            onValueChange={() => form.setValue("topic_id", "")}
          />
          <SearchableSelectField
            control={form.control}
            name="topic_id"
            label="Topic"
            placeholder={subjectId ? "Choose a topic" : "Choose a subject first"}
            searchPlaceholder="Search topics…"
            disabled={!subjectId}
            options={topics.filter((t) => t.subject_id === subjectId).map((t) => ({ value: t.id, label: t.name }))}
          />
          <TextareaField
            control={form.control}
            name="text"
            label="Question"
            rows={4}
            maxLength={2000}
            description="Plain text. English, Bangla or both. Line breaks are kept."
          />
        </FormSection>
        <FormSection title="Answer options">
          <OptionsEditor control={form.control} />
        </FormSection>
        <FormSection title="Details">
          <SelectField
            control={form.control}
            name="difficulty"
            label="Difficulty"
            options={[
              { value: "1", label: "Easy" },
              { value: "2", label: "Medium" },
              { value: "3", label: "Hard" },
            ]}
          />
          <TextareaField control={form.control} name="explanation" label="Explanation" rows={3} maxLength={4000} />
          <TextField control={form.control} name="source" label="Source (optional)" maxLength={200} />
          <TextField control={form.control} name="exam_tag" label="Exam tag (optional)" maxLength={100} />
          <CheckField control={form.control} name="is_active" label="Active" description="Active questions can appear in exams." />
        </FormSection>
      </ResourceForm>
      <div className="xl:sticky xl:top-20 xl:self-start">
        <QuestionPreview values={preview} />
      </div>
    </div>
  );
}
