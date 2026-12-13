import { listSubjects } from "@/modules/catalog";
import { TemplateForm } from "../template-form";

export const metadata = { title: "New exam template" };

export default async function NewTemplatePage() {
  const subjects = await listSubjects();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New exam template</h1>
      <TemplateForm subjects={subjects} />
    </div>
  );
}
