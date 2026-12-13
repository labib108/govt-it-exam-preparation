import { notFound } from "next/navigation";
import { getQuestion, listSubjects, listTopics, QuestionForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Edit question" };

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [question, subjects, topics] = await Promise.all([getQuestion(id), listSubjects(), listTopics()]);
  if (!question) notFound();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Edit question" />
      <QuestionForm subjects={subjects} topics={topics} question={question} />
    </div>
  );
}
