import { notFound } from "next/navigation";
import { getTemplate, listSubjects, listTopics, TemplateForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Edit exam template" };

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [template, subjects, topics] = await Promise.all([getTemplate(id), listSubjects(), listTopics()]);
  if (!template) notFound();
  return (
    <div className="flex max-w-5xl flex-col gap-6">
      <PageHeader title="Edit exam template" description={template.name} />
      <TemplateForm subjects={subjects} topics={topics} template={template} />
    </div>
  );
}
