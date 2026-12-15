"use client";

import { useActionState } from "react";
import { Alert } from "./alert";
import { Input } from "./input";
import { Label } from "./label";
import { SubmitButton } from "./submit-button";

type State = { error?: string; message?: string };

function Field({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<"input">) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} {...props} />
    </div>
  );
}

export function AuthForm({
  action,
  submitLabel,
  withName = false,
}: {
  action: (prev: State, formData: FormData) => Promise<State>;
  submitLabel: string;
  withName?: boolean;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.message && <Alert tone="success">{state.message}</Alert>}
      {withName && <Field id="name" label="Name" autoComplete="name" required />}
      <Field id="email" type="email" label="Email" autoComplete="email" required />
      <Field
        id="password"
        type="password"
        label="Password"
        autoComplete={withName ? "new-password" : "current-password"}
        minLength={8}
        required
      />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
