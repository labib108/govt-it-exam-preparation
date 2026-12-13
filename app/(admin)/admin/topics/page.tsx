import Link from "next/link";
import { deleteTopics, listSubjects, pageTopics, TOPIC_LIST } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { TopicsTable } from "./_components/topics-table";

export const metadata = { title: "Topics" };

export default async function TopicsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, TOPIC_LIST);
  const [{ rows, total, page }, subjects] = await Promise.all([pageTopics(params), listSubjects()]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Topics"
        description="Each topic belongs to one subject."
        action={
          <Button asChild>
            <Link href="/admin/topics/new">Add topic</Link>
          </Button>
        }
      />
      <TopicsTable
        rows={rows}
        total={total}
        page={page}
        params={params}
        subjects={subjects.map((s) => ({ value: s.id, label: s.name }))}
        onDelete={deleteTopics}
      />
    </div>
  );
}
