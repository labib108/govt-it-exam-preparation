"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { createSubject, updateSubject } from "../actions/subjects";
import type { Subject } from "../queries/subjects";

const schema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  sort_order: z.string().regex(/^\d{1,5}$/, "Use a whole number from 0 to 10000."),
});
type Values = z.infer<typeof schema>;

export function SubjectForm({ subject }: { subject?: Subject }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: subject?.name ?? "", sort_order: String(subject?.sort_order ?? 0) },
  });
  return (
    <ResourceForm
      form={form}
      action={subject ? updateSubject : createSubject}
      toFormData={(v) => {
        const fd = new FormData();
        if (subject) fd.set("id", subject.id);
        fd.set("name", v.name);
        fd.set("sort_order", v.sort_order);
        return fd;
      }}
      listHref="/admin/subjects"
      submitLabel={subject ? "Save changes" : "Save subject"}
      anotherLabel={subject ? undefined : "Save & add another"}
      onAnother={() => {
        form.reset({ name: "", sort_order: String(Number(form.getValues("sort_order")) + 1) });
        form.setFocus("name");
      }}
    >
      <FormSection title="Subject details" description="A subject groups related topics, such as English or General Knowledge.">
        <TextField
          control={form.control}
          name="name"
          label="Name"
          maxLength={120}
          placeholder="e.g. General Knowledge"
          autoComplete="off"
          autoFocus={!subject}
          description="Shown to students and admins. Up to 120 characters."
        />
        <div className="sm:max-w-48">
          <TextField
            control={form.control}
            name="sort_order"
            label="Sort order"
            inputMode="numeric"
            placeholder="0"
            description="Lower numbers come first."
          />
        </div>
      </FormSection>
    </ResourceForm>
  );
}
