import Link from "next/link";
import { IMPORT_LIST, pageImports, undoImport } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { ImportsTable } from "./_components/imports-table";

export const metadata = { title: "Imports" };

export default async function ImportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, IMPORT_LIST);
  const { rows, total, page } = await pageImports(params);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Imports"
        description="History of CSV imports. Undo removes the questions an import added."
        action={
          <Button asChild>
            <Link href="/admin/imports/new">New import</Link>
          </Button>
        }
      />
      <ImportsTable rows={rows} total={total} page={page} params={params} onUndo={undoImport} />
    </div>
  );
}
