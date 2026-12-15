"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { ResourceForm } from "@/shared/ui/resource-form";
import { updateName } from "../actions/profile";
import { nameSchema, type NameValues } from "../domain/profile";

/** Edit the signed-in user's own name. `returnHref` is the page it lives on. */
export function ProfileForm({ name, email, returnHref }: { name: string; email: string; returnHref: string }) {
  const form = useForm<NameValues>({ resolver: zodResolver(nameSchema), defaultValues: { name } });
  return (
    <ResourceForm
      form={form}
      action={updateName}
      toFormData={(v) => {
        const fd = new FormData();
        fd.set("name", v.name);
        return fd;
      }}
      listHref={returnHref}
      submitLabel="Save profile"
      showCancel={false}
    >
      <FormSection title="Profile" description="Your name appears in the top menu.">
        <TextField control={form.control} name="name" label="Full name" maxLength={100} autoComplete="name" />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="account-email">Email</Label>
          <Input id="account-email" value={email} readOnly disabled />
          <p className="text-sm text-muted-foreground">Your sign-in email cannot be changed here.</p>
        </div>
      </FormSection>
    </ResourceForm>
  );
}
