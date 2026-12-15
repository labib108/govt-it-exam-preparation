"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { Alert } from "./alert";
import { Button } from "./button";
import { ConfirmDialog } from "./confirm-dialog";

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
  submitDisabled = false,
  submitPosition = "bottom",
  summary,
  confirm,
  children,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  variant?: "primary" | "secondary";
  className?: string;
  /** Keeps the submit button off until the form is ready (for example, nothing chosen yet). */
  submitDisabled?: boolean;
  /** Where the submit button sits relative to the fields. */
  submitPosition?: "top" | "bottom";
  /** Shown beside the submit button in a bar (for example, what is selected). */
  summary?: React.ReactNode;
  /** Asks first: the form is only submitted after the user confirms in a dialog. */
  confirm?: { title: string; description: string; confirmLabel?: string; cancelLabel?: string; content?: React.ReactNode };
  children?: React.ReactNode;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const [asking, setAsking] = useState(false);
  const held = useRef<FormData | null>(null);
  const send = (formData: FormData) => startTransition(() => dispatch(formData));
  const button = (
    <Button
      type="submit"
      variant={variant}
      size={summary ? "lg" : "default"}
      className={summary ? "w-full shrink-0 sm:w-auto" : undefined}
      disabled={pending || submitDisabled}
      aria-busy={pending}
    >
      {pending ? "Please wait…" : submitLabel}
    </Button>
  );
  const submit = summary ? (
    <div className="flex flex-col gap-3 rounded-control border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
      <div className="min-w-0 text-sm">{summary}</div>
      {button}
    </div>
  ) : (
    button
  );
  return (
    <>
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        if (confirm) {
          held.current = formData;
          setAsking(true);
        } else send(formData);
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
      {submitPosition === "top" && submit}
      {children}
      {submitPosition === "bottom" && submit}
    </form>
    {confirm && (
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={confirm.title}
        description={confirm.description}
        confirmLabel={confirm.confirmLabel ?? "OK"}
        cancelLabel={confirm.cancelLabel ?? "Cancel"}
        tone="default"
        onConfirm={() => {
          setAsking(false);
          if (held.current) send(held.current);
        }}
      >
        {confirm.content}
      </ConfirmDialog>
    )}
    </>
  );
}
