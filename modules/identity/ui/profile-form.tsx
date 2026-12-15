"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { updateProfile } from "../actions/profile";
import { profileSchema, type ProfileValues } from "../domain/profile";

type Values = ProfileValues;

/** Lets the signed-in user update their own name and password. `returnHref` is the page it lives on. */
export function ProfileForm({ name, returnHref }: { name: string; returnHref: string }) {
  const form = useForm<Values>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name, current: "", password: "", confirm: "" },
  });
  return (
    <ResourceForm
      form={form}
      action={updateProfile}
      toFormData={(v) => {
        const fd = new FormData();
        fd.set("name", v.name);
        fd.set("current", v.current);
        fd.set("password", v.password);
        fd.set("confirm", v.confirm);
        return fd;
      }}
      listHref={returnHref}
      submitLabel="Save changes"
    >
      <FormSection title="Your details" description="This name is shown in the top menu.">
        <TextField control={form.control} name="name" label="Name" maxLength={100} autoComplete="name" />
      </FormSection>
      <FormSection title="Password" description="To change it, enter your current password first. Leave all three fields empty to keep it.">
        <TextField control={form.control} name="current" label="Current password" type="password" maxLength={72} autoComplete="current-password" />
        <TextField
          control={form.control}
          name="password"
          label="New password"
          type="password"
          maxLength={72}
          autoComplete="new-password"
          description="At least 8 characters."
        />
        <TextField control={form.control} name="confirm" label="Confirm new password" type="password" maxLength={72} autoComplete="new-password" />
      </FormSection>
    </ResourceForm>
  );
}
