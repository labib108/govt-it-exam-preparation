import { CSV_HEADERS, listImports, runCsvImport, undoImport } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Card } from "@/shared/ui/card";
import { ImportForm } from "./import-form";

export const metadata = { title: "Import questions" };

export default async function ImportQuestionsPage() {
  const imports = await listImports();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Import questions from CSV</h1>
      <Card className="flex flex-col gap-2 text-sm">
        <p>
          Columns, in any order: <code>{CSV_HEADERS.join(", ")}</code>.
        </p>
        <p>
          <code>correct</code> is A, B, C or D. Subjects and topics must already exist. If any row has a problem, nothing
          is imported and every problem is listed.
        </p>
        <p>
          A question already in the bank (any topic, any earlier upload) or repeated in the file is a duplicate: the
          preview shows where it lives and the import skips it.
        </p>
        <p>
          <a href="/sample-questions.csv" download className="text-primary underline">
            Download a sample file
          </a>
        </p>
      </Card>

      <ImportForm action={runCsvImport} />

      <section aria-label="Import history" className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Import history</h2>
        {imports.length === 0 && <p className="text-muted">No imports yet.</p>}
        <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
          {imports.map((i) => (
            <li key={i.id} className="flex flex-col gap-2 px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-medium">{i.file_name}</span>
                <span className="text-sm text-muted">{i.created_at.slice(0, 10)}</span>
              </div>
              <p className="text-sm text-muted">
                {i.total_rows} rows · {i.imported_count} imported · {i.duplicate_count} duplicates skipped ·{" "}
                {i.status === "undone" ? "Undone" : "Active"}
              </p>
              {i.status === "active" && i.imported_count > 0 && (
                <ActionForm action={undoImport} submitLabel="Undo import" variant="secondary" className="flex flex-col gap-2">
                  <input type="hidden" name="id" value={i.id} />
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" name="confirm" className="size-5 accent-primary" />
                    Delete the {i.imported_count} question(s) from this import
                  </label>
                </ActionForm>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
