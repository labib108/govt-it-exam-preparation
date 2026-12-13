import { CSV_HEADERS, importQuestionsCsv } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Card } from "@/shared/ui/card";

export const metadata = { title: "Import questions" };

export default function ImportQuestionsPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Import questions from CSV</h1>
      <Card className="flex flex-col gap-2 text-sm">
        <p>
          Columns, in any order: <code>{CSV_HEADERS.join(", ")}</code>.
        </p>
        <p>
          <code>correct</code> is A, B, C or D. Subjects and topics must already exist. If any row has a problem,
          nothing is imported and every problem is listed.
        </p>
        <p>
          <a href="/sample-questions.csv" download className="text-primary underline">
            Download a sample file
          </a>
        </p>
      </Card>
      <ActionForm action={importQuestionsCsv} submitLabel="Import" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="file" className="text-sm font-medium">
            CSV file
          </label>
          <input id="file" name="file" type="file" accept=".csv,text/csv" required className="min-h-11 text-base" />
        </div>
      </ActionForm>
    </div>
  );
}
