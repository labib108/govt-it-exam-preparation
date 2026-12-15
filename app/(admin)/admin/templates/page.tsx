import Link from "next/link";
import { deleteTemplates, pageTemplates, setTemplatePublished, TEMPLATE_LIST } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { TemplatesTable } from "./_components/templates-table";

export const metadata = { title: "Exam templates" };

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, TEMPLATE_LIST);
  const { rows, total, page } = await pageTemplates(params);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Exam templates"
        description="Each template sets the questions per subject, time and marking."
        action={
          <Button asChild>
            <Link href="/admin/templates/new">Add template</Link>
          </Button>
        }
      />
      <TemplatesTable rows={rows} total={total} page={page} params={params} onDelete={deleteTemplates} onSetPublished={setTemplatePublished} />
    </div>
  );
}
