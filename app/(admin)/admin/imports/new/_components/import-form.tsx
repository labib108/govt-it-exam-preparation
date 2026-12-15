"use client";

import Link from "next/link";
import { Download, FileSpreadsheet } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import type { ImportState } from "@/modules/catalog";
import { Alert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { FormSection } from "@/shared/ui/form-section";
import { Label } from "@/shared/ui/label";
import { StatCard } from "@/shared/ui/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

const COLUMNS = ["subject", "topic", "question", "A", "B", "C", "D", "correct", "explanation"];
const OPTIONAL_COLUMNS = ["difficulty", "tag"];

/** "Line 12: message" -> { line: "12", message }. */
function splitProblem(text: string) {
  const match = /^Line (\d+): (.*)$/.exec(text);
  return match ? { line: match[1], message: match[2] } : { line: "", message: text };
}

export function ImportForm({ action }: { action: (prev: ImportState, formData: FormData) => Promise<ImportState> }) {
  const [state, dispatch, pending] = useActionState(action, {});
  // The import button only works for the file that was previewed.
  const [fileChanged, setFileChanged] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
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

      <FormSection title="1. Choose a file" description="Upload a CSV. Nothing is saved until you confirm the preview.">
        <div className="relative flex flex-col items-center gap-2 rounded-lg border border-dashed bg-muted/40 px-4 py-8 text-center transition-colors focus-within:ring-2 focus-within:ring-ring hover:bg-muted">
          <FileSpreadsheet className="size-8 text-primary" aria-hidden />
          <Label htmlFor="file" className="text-base font-medium">
            {fileName ?? "Drop a CSV here or click to browse"}
          </Label>
          <p className="text-sm text-muted-foreground">{fileName ? "Click to choose a different file" : "CSV only, maximum 1 MB"}</p>
          <input
            id="file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            required
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            onChange={(event) => {
              setFileChanged(true);
              setFileName(event.target.files?.[0]?.name ?? null);
            }}
          />
        </div>
        <div className="grid gap-2">
          <p className="text-sm font-medium">Required columns</p>
          <div className="flex flex-wrap gap-1.5">
            {COLUMNS.map((c) => (
              <Badge key={c} variant="outline">
                {c}
              </Badge>
            ))}
            {OPTIONAL_COLUMNS.map((c) => (
              <Badge key={c} variant="secondary">
                {c} (optional)
              </Badge>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            difficulty: 1, 2, 3 or easy, medium, hard (blank = medium). tag: free text, for example an exam name.
          </p>
          <Button asChild variant="link" className="h-auto justify-start p-0">
            <a href="/sample-questions.csv" download>
              <Download aria-hidden /> Download a sample file
            </a>
          </Button>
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
        <FormSection title="2. Review the preview" description={preview.fileName}>
          {fileChanged && <Alert tone="warning">You chose a different file. Preview it again before importing.</Alert>}
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard label="New, will be added" value={preview.newCount} tone="success" />
            <StatCard label="Duplicates, skipped" value={preview.totalRows - preview.newCount} />
            <StatCard label="Conflicts" value={0} hint="Any conflict blocks the whole file" />
          </div>
          {preview.newGroups.length > 0 && (
            <Alert tone="warning">
              <p className="font-medium">Will be created on import. Existing subjects and topics are reused, not duplicated.</p>
              <ul className="mt-2 grid gap-1">
                {preview.newGroups.map((g) => (
                  <li key={g.subject}>
                    {g.isNewSubject ? "New subject" : "Existing subject"} <strong>{g.subject}</strong>, {g.topics.length} new topic(s): {g.topics.join("; ")}
                  </li>
                ))}
              </ul>
            </Alert>
          )}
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

      <div className="sticky bottom-0 -mx-1 flex flex-wrap gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur">
        <Button type="submit" name="intent" value="preview" variant={canImport ? "secondary" : "primary"} disabled={pending} aria-busy={pending}>
          {pending ? "Please wait…" : "Preview file"}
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
