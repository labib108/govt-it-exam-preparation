import { notFound } from "next/navigation";
import { deleteTemplate, getTemplate, listSubjects } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { TemplateForm } from "../template-form";

export const metadata = { title: "Edit exam template" };

export default async function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [template, subjects] = await Promise.all([getTemplate(id), listSubjects()]);
  if (!template) notFound();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit exam template</h1>
      <TemplateForm subjects={subjects} template={template} />
      <ActionForm action={deleteTemplate} submitLabel="Delete template" variant="secondary" className="max-w-2xl">
        <input type="hidden" name="id" value={template.id} />
      </ActionForm>
    </div>
  );
}
