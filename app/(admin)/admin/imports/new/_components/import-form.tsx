"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import type { ImportState } from "@/modules/catalog";
import { Alert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { FormSection } from "@/shared/ui/form-section";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

/** "Line 12: message" -> { line: "12", message }. */
function splitProblem(text: string) {
  const match = /^Line (\d+): (.*)$/.exec(text);
  return match ? { line: match[1], message: match[2] } : { line: "", message: text };
}

export function ImportForm({ action }: { action: (prev: ImportState, formData: FormData) => Promise<ImportState> }) {
  const [state, dispatch, pending] = useActionState(action, {});
  // The import button only works for the file that was previewed.
  const [fileChanged, setFileChanged] = useState(false);
  const preview = state.preview;
  const canImport = !!preview && !fileChanged && preview.newCount > 0;
  const problems = state.error && state.details ? state.details.map(splitProblem) : [];

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const formData = new FormData(event.currentTarget, submitter);
        if (formData.get("intent") !== "import") setFileChanged(false);
        startTransition(() => dispatch(formData));
      }}
    >
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.message && (
        <Alert tone="success">
          {state.message} <Link href="/admin/imports" className="font-medium underline">View import history</Link>
        </Alert>
      )}

      <FormSection title="CSV file" description="Columns: subject, topic, question, A, B, C, D, correct, explanation. Maximum 1 MB.">
        <div className="grid gap-2">
          <Label htmlFor="file">CSV file</Label>
          <Input id="file" name="file" type="file" accept=".csv,text/csv" required onChange={() => setFileChanged(true)} />
          <p className="text-sm text-muted-foreground">
            <Button asChild variant="link" className="h-auto p-0">
              <a href="/sample-questions.csv" download>
                Download a sample file
              </a>
            </Button>
          </p>
        </div>
      </FormSection>

      {problems.length > 0 && (
        <FormSection title="Conflicts" description="Fix these in the file. Nothing is imported until every row is valid.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Line</TableHead>
                <TableHead>Problem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {problems.map((p) => (
                <TableRow key={`${p.line}-${p.message}`}>
                  <TableCell>{p.line}</TableCell>
                  <TableCell className="whitespace-normal">{p.message}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </FormSection>
      )}

      {preview && (
        <FormSection title={`Preview: ${preview.fileName}`}>
          {fileChanged && <Alert tone="warning">You chose a different file. Preview it again before importing.</Alert>}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Rows</TableHead>
                <TableHead>What happens</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>
                  <Badge variant="success">New</Badge>
                </TableCell>
                <TableCell>{preview.newCount}</TableCell>
                <TableCell>Will be added</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>
                  <Badge variant="warning">Duplicate</Badge>
                </TableCell>
                <TableCell>{preview.totalRows - preview.newCount}</TableCell>
                <TableCell>Skipped</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>
                  <Badge variant="danger">Conflict</Badge>
                </TableCell>
                <TableCell>0</TableCell>
                <TableCell>Any conflict blocks the whole file</TableCell>
              </TableRow>
            </TableBody>
          </Table>
          {preview.duplicates.length > 0 && (
            <Table aria-label="Duplicates">
              <TableHeader>
                <TableRow>
                  <TableHead>Line</TableHead>
                  <TableHead>Question</TableHead>
                  <TableHead>Already exists</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.duplicates.map((d) => (
                  <TableRow key={d.line}>
                    <TableCell>{d.line}</TableCell>
                    <TableCell className="max-w-xs whitespace-normal">{d.text}</TableCell>
                    <TableCell className="whitespace-normal text-muted-foreground">{d.where}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {preview.moreDuplicates > 0 && <p className="text-sm text-muted-foreground">…and {preview.moreDuplicates} more duplicates.</p>}
          {preview.newCount === 0 && <p className="text-sm text-muted-foreground">Nothing new to import.</p>}
        </FormSection>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="intent" value="preview" variant={canImport ? "secondary" : "primary"} disabled={pending} aria-busy={pending}>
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
