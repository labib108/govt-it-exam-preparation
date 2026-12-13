"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { SelectField, TextField } from "@/shared/ui/fields";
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
    >
      <FormSection title="Topic">
        <SelectField
          control={form.control}
          name="subject_id"
          label="Subject"
          placeholder="Choose a subject"
          options={subjects.map((s) => ({ value: s.id, label: s.name }))}
        />
        <TextField control={form.control} name="name" label="Name" maxLength={120} />
      </FormSection>
    </ResourceForm>
  );
}
