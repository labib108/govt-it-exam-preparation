import { listSubjects, TemplateForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add exam template" };

export default async function NewTemplatePage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Add exam template" />
      <TemplateForm subjects={await listSubjects()} />
    </div>
  );
}
