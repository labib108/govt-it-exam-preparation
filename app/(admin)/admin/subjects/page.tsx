import Link from "next/link";
import { deleteSubjects, pageSubjects, SUBJECT_LIST } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { SubjectsTable } from "./_components/subjects-table";

export const metadata = { title: "Subjects" };

export default async function SubjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, SUBJECT_LIST);
  const { rows, total, page } = await pageSubjects(params);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Subjects"
        description="Top-level groups of questions."
        action={
          <Button asChild>
            <Link href="/admin/subjects/new">Add subject</Link>
          </Button>
        }
      />
      <SubjectsTable rows={rows} total={total} page={page} params={params} onDelete={deleteSubjects} />
    </div>
  );
}
