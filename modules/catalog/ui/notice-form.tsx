"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckField, TextareaField, TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { saveNotice } from "../actions/notices";
import type { Notice } from "../queries/notices";

const schema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  slug: z.string().trim().max(100),
  body: z.string().trim().min(1, "Body is required."),
  is_published: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function NoticeForm({ notice }: { notice?: Notice }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: notice?.title ?? "",
      slug: notice?.slug ?? "",
      body: notice?.body ?? "",
      is_published: notice?.is_published ?? false,
    },
  });
  return (
    <ResourceForm
      form={form}
      action={saveNotice}
      toFormData={(v) => {
        const fd = new FormData();
        if (notice) fd.set("id", notice.id);
        fd.set("title", v.title);
        fd.set("slug", v.slug);
        fd.set("body", v.body);
        if (v.is_published) fd.set("is_published", "on");
        return fd;
      }}
      listHref="/admin/notices"
    >
      <FormSection title="Notice">
        <TextField control={form.control} name="title" label="Title" maxLength={200} />
        <TextField control={form.control} name="slug" label="Web address (optional)" description="Leave empty to make it from the title." maxLength={100} />
        <TextareaField control={form.control} name="body" label="Body" rows={8} />
        <CheckField control={form.control} name="is_published" label="Published" description="Published notices are visible to everyone." />
      </FormSection>
    </ResourceForm>
  );
}
