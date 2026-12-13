"use client";

import { useActionState } from "react";
import { Alert } from "./alert";
import { Input } from "./legacy-fields";
import { SubmitButton } from "./submit-button";

type State = { error?: string; message?: string };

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
      {withName && <Input id="name" name="name" label="Name" autoComplete="name" required />}
      <Input id="email" name="email" type="email" label="Email" autoComplete="email" required />
      <Input
        id="password"
        name="password"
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
