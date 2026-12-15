"use client";

import { useActionState } from "react";
import { Alert } from "./alert";
import { Field } from "./field";
import { SubmitButton } from "./submit-button";

type State = { error?: string; message?: string };

export function AuthForm({
  action,
  submitLabel,
  withName = false,
  labels = {},
}: {
  action: (prev: State, formData: FormData) => Promise<State>;
  submitLabel: string;
  withName?: boolean;
  /** Override the visible labels (e.g. Bangla). Defaults are English. */
  labels?: { name?: string; email?: string; password?: string };
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.message && <Alert tone="success">{state.message}</Alert>}
      {withName && <Field id="name" label={labels.name ?? "Name"} autoComplete="name" required />}
      <Field id="email" type="email" label={labels.email ?? "Email"} autoComplete="email" required />
      <Field
        id="password"
        type="password"
        label={labels.password ?? "Password"}
        autoComplete={withName ? "new-password" : "current-password"}
        minLength={8}
        required
      />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
