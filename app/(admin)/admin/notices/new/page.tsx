import { NoticeForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add notice" };

export default function NewNoticePage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Add notice" />
      <NoticeForm />
    </div>
  );
}
