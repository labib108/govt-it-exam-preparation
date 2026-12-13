"use client";

import { startTransition, useActionState, useState } from "react";
import type { ImportState } from "@/modules/catalog";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";

export function ImportForm({ action }: { action: (prev: ImportState, formData: FormData) => Promise<ImportState> }) {
  const [state, dispatch, pending] = useActionState(action, {});
  // The import button only works for the file that was previewed.
  const [fileChanged, setFileChanged] = useState(false);
  const preview = state.preview;
  const canImport = !!preview && !fileChanged && preview.newCount > 0;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const formData = new FormData(event.currentTarget, submitter);
        if (formData.get("intent") !== "import") setFileChanged(false);
        startTransition(() => dispatch(formData));
      }}
    >
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.details && state.details.length > 0 && (
        <ul aria-label="Problems" className="list-disc rounded-control border border-border bg-surface py-3 pl-8 pr-4 text-sm">
          {state.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
      {state.message && <Alert tone="success">{state.message}</Alert>}

      <div className="flex flex-col gap-1">
        <label htmlFor="file" className="text-sm font-medium">
          CSV file
        </label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".csv,text/csv"
          required
          className="min-h-11 text-base"
          onChange={() => setFileChanged(true)}
        />
      </div>

      {preview && (
        <section aria-label="Preview" className="flex flex-col gap-3 rounded-control border border-border p-4">
          <h2 className="text-lg font-semibold">Preview: {preview.fileName}</h2>
          <p>
            {preview.totalRows} row(s): <strong>{preview.newCount} new</strong>, {preview.totalRows - preview.newCount} duplicate(s) that will be skipped.
          </p>
          {fileChanged && <Alert tone="warning">You chose a different file. Preview it again before importing.</Alert>}
          {preview.duplicates.length > 0 && (
            <ul aria-label="Duplicates" className="flex flex-col divide-y divide-border rounded-control border border-border text-sm">
              {preview.duplicates.map((d) => (
                <li key={d.line} className="flex flex-col gap-1 px-3 py-2">
                  <span>
                    Line {d.line}: {d.text}
                  </span>
                  <span className="text-muted">{d.where}</span>
                </li>
              ))}
              {preview.moreDuplicates > 0 && <li className="px-3 py-2 text-muted">…and {preview.moreDuplicates} more.</li>}
            </ul>
          )}
          {preview.newCount === 0 && <p className="text-muted">Nothing new to import.</p>}
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" name="intent" value="preview" variant={canImport ? "secondary" : "primary"} disabled={pending}>
          {pending ? "Please wait…" : "Preview"}
        </Button>
        {canImport && (
          <Button type="submit" name="intent" value="import" disabled={pending}>
            Import {preview.newCount} new question(s)
          </Button>
        )}
      </div>
    </form>
  );
}
