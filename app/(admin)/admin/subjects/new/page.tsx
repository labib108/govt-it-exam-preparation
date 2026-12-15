import { SubjectForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add subject" };

export default function NewSubjectPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Add subject" description="Create a top-level group, then add topics and questions under it." />
      <SubjectForm />
    </div>
  );
}
