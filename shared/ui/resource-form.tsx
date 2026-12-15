"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { Alert } from "./alert";
import { Button } from "./button";
import { Form } from "./form";
import type { ActionState } from "./action-form";

export type SaveIntent = "save" | "another";

/**
 * Create/edit form shell: validates with react-hook-form + Zod, posts FormData to a server
 * action, shows field errors, disables submit while saving and toasts the result.
 * The server action still re-validates everything.
 */
export function ResourceForm<V extends FieldValues>({
  form,
  action,
  toFormData,
  listHref,
  submitLabel = "Save",
  anotherLabel,
  onAnother,
  showCancel = true,
  children,
}: {
  form: UseFormReturn<V, unknown, V>;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  toFormData: (values: V, intent: SaveIntent) => FormData;
  listHref: string;
  submitLabel?: string;
  /** Adds a "Save & add another" button that stays on the page. */
  anotherLabel?: string;
  onAnother?: () => void;
  /** Hide the Cancel button (for pages that are not reached from a list). */
  showCancel?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [intent, setIntent] = useState<SaveIntent>("save");

  function run(values: V, chosen: SaveIntent) {
    setServerError(null);
    startTransition(async () => {
      const result = await action({}, toFormData(values, chosen));
      if (result.error) {
        setServerError(result.error);
        toast.error(result.error);
        return;
      }
      if (chosen === "another") {
        toast.success(result.message ?? "Saved.");
        onAnother?.();
      } else {
        // The list page shows the success toast (FlashToast), so it survives the navigation.
        router.push(`${listHref}?saved=1`);
      }
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const chosen: SaveIntent = submitter?.getAttribute("data-intent") === "another" ? "another" : "save";
    setIntent(chosen);
    return form.handleSubmit((values) => run(values, chosen))(event);
  }

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
        {serverError && <Alert tone="danger">{serverError}</Alert>}
        {children}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} aria-busy={pending}>
            {pending && intent === "save" ? "Saving…" : submitLabel}
          </Button>
          {anotherLabel && (
            <Button type="submit" variant="secondary" disabled={pending} data-intent="another">
              {pending && intent === "another" ? "Saving…" : anotherLabel}
            </Button>
          )}
          {showCancel && (
            <Button variant="ghost" disabled={pending} onClick={() => router.push(listHref)}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
