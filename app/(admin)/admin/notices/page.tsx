import Link from "next/link";
import { deleteNotices, NOTICE_LIST, pageNotices } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { NoticesTable } from "./_components/notices-table";

export const metadata = { title: "Notices" };

export default async function NoticesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, NOTICE_LIST);
  const { rows, total, page } = await pageNotices(params);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Notices"
        description="Announcements shown on the public Notices page."
        action={
          <Button asChild>
            <Link href="/admin/notices/new">Add notice</Link>
          </Button>
        }
      />
      <NoticesTable rows={rows} total={total} page={page} params={params} onDelete={deleteNotices} />
    </div>
  );
}
