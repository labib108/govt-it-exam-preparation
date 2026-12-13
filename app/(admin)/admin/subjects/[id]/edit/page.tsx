import { notFound } from "next/navigation";
import { listSubjects, SubjectForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Edit subject" };

export default async function EditSubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const subject = (await listSubjects()).find((s) => s.id === id);
  if (!subject) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Edit subject" description={subject.name} />
      <SubjectForm subject={subject} />
    </div>
  );
}
