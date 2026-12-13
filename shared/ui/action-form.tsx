"use client";

import { startTransition, useActionState } from "react";
import { Alert } from "./alert";
import { Button } from "./button";

export type ActionState = { error?: string; message?: string; details?: string[] };

/**
 * Generic server-action form: shows the action's error or success message.
 * Submits through a transition instead of the `action` prop so React does not
 * reset the fields after a validation error (the admin keeps what they typed).
 */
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
  const [state, dispatch, pending] = useActionState(action, {});
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => dispatch(formData));
      }}
    >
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
      <Button type="submit" variant={variant} disabled={pending} aria-busy={pending}>
        {pending ? "Please wait…" : submitLabel}
      </Button>
    </form>
  );
}
