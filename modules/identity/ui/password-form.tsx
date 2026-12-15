"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { TextField } from "@/shared/ui/fields";
import { FormSection } from "@/shared/ui/form-section";
import { ResourceForm } from "@/shared/ui/resource-form";
import { changePassword } from "../actions/profile";
import { passwordSchema, type PasswordValues } from "../domain/profile";

/** Change the signed-in user's own password. Needs the current one. */
export function PasswordForm({ returnHref }: { returnHref: string }) {
  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: "", password: "", confirm: "" },
  });
  return (
    <ResourceForm
      form={form}
      action={changePassword}
      toFormData={(v) => {
        const fd = new FormData();
        fd.set("current", v.current);
        fd.set("password", v.password);
        fd.set("confirm", v.confirm);
        return fd;
      }}
      listHref={returnHref}
      submitLabel="Update password"
      showCancel={false}
    >
      <FormSection title="Password" description="Use at least 8 characters. You stay signed in on this device after changing it.">
        <TextField control={form.control} name="current" label="Current password" type="password" maxLength={72} autoComplete="current-password" />
        <TextField control={form.control} name="password" label="New password" type="password" maxLength={72} autoComplete="new-password" />
        <TextField control={form.control} name="confirm" label="Confirm new password" type="password" maxLength={72} autoComplete="new-password" />
      </FormSection>
    </ResourceForm>
  );
}
