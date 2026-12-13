"use client";

import { useActionState } from "react";
import { Alert } from "./alert";
import { SubmitButton } from "./submit-button";

export type ActionState = { error?: string; message?: string; details?: string[] };

/** Generic server-action form: shows the action's error or success message. */
export function ActionForm({
  action,
  submitLabel,
  variant = "primary",
  className = "",
  children,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  variant?: "primary" | "secondary";
  className?: string;
  children?: React.ReactNode;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.details && state.details.length > 0 && (
        <ul aria-label="Problems" className="list-disc rounded-control border border-border bg-surface py-3 pl-8 pr-4 text-sm text-text">
          {state.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {state.message && <Alert tone="success">{state.message}</Alert>}
      {children}
      <SubmitButton variant={variant}>{submitLabel}</SubmitButton>
    </form>
  );
}
