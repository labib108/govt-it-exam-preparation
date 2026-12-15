import { listSubjects, listTopics, TemplateForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add exam template" };

export default async function NewTemplatePage() {
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <PageHeader title="Add exam template" description="Choose how questions are picked, then set time and marking." />
      <TemplateForm subjects={subjects} topics={topics} />
    </div>
  );
}
