import { notFound } from "next/navigation";
import { getNotice, NoticeForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Edit notice" };

export default async function EditNoticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notice = await getNotice(id);
  if (!notice) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Edit notice" description={notice.title} />
      <NoticeForm notice={notice} />
    </div>
  );
}
