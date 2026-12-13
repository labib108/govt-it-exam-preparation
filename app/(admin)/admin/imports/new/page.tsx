import { runCsvImport } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";
import { ImportForm } from "./_components/import-form";

export const metadata = { title: "Import questions" };

export default function NewImportPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader title="Import questions" description="Upload a CSV, preview what will change, then confirm." />
      <ImportForm action={runCsvImport} />
    </div>
  );
}
