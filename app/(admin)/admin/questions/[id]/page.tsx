import { notFound } from "next/navigation";
import { deleteQuestion, getQuestion, listSubjects, listTopics } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { QuestionForm } from "../question-form";

export const metadata = { title: "Edit question" };

export default async function EditQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [question, subjects, topics] = await Promise.all([getQuestion(id), listSubjects(), listTopics()]);
  if (!question) notFound();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit question</h1>
      <QuestionForm subjects={subjects} topics={topics} question={question} />
      <ActionForm action={deleteQuestion} submitLabel="Delete question" variant="secondary" className="max-w-2xl">
        <input type="hidden" name="id" value={question.id} />
      </ActionForm>
    </div>
  );
}
