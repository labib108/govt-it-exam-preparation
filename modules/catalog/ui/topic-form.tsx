"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/shared/ui/alert";
import { SearchableSelectField, TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { createTopic, updateTopic } from "../actions/subjects";
import type { Subject, Topic } from "../queries/subjects";

const schema = z.object({
  subject_id: z.string().min(1, "Choose a subject."),
  name: z.string().trim().min(1, "Name is required.").max(120),
});
type Values = z.infer<typeof schema>;

export function TopicForm({ subjects, topic }: { subjects: Subject[]; topic?: Topic }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { subject_id: topic?.subject_id ?? "", name: topic?.name ?? "" },
  });
  return (
    <ResourceForm
      form={form}
      action={topic ? updateTopic : createTopic}
      toFormData={(v) => {
        const fd = new FormData();
        if (topic) fd.set("id", topic.id);
        fd.set("subject_id", v.subject_id);
        fd.set("name", v.name);
        return fd;
      }}
      listHref="/admin/topics"
      submitLabel={topic ? "Save changes" : "Save topic"}
      anotherLabel={topic ? undefined : "Save & add another"}
      onAnother={() => {
        form.reset({ subject_id: form.getValues("subject_id"), name: "" });
        form.setFocus("name");
      }}
    >
      {subjects.length === 0 && (
        <Alert tone="warning">
          A topic belongs to a subject, and there are no subjects yet.{" "}
          <Link href="/admin/subjects/new" className="font-medium underline">
            Add a subject first
          </Link>
          .
        </Alert>
      )}
      <FormSection title="Topic details" description="A topic is a smaller area inside a subject, such as Grammar under English.">
        <SearchableSelectField
          control={form.control}
          name="subject_id"
          label="Subject"
          placeholder={subjects.length === 0 ? "No subjects yet" : "Choose a subject"}
          searchPlaceholder="Search subjects…"
          disabled={subjects.length === 0}
          description="The subject this topic belongs to."
          options={subjects.map((s) => ({ value: s.id, label: s.name }))}
        />
        <TextField
          control={form.control}
          name="name"
          label="Name"
          maxLength={120}
          placeholder="e.g. Grammar"
          autoComplete="off"
          description="Shown to students and admins. Up to 120 characters."
        />
      </FormSection>
    </ResourceForm>
  );
}
