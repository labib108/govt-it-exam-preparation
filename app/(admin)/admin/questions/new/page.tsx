import { listSubjects, listTopics, QuestionForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add question" };

export default async function NewQuestionPage() {
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Add question" />
      <QuestionForm subjects={subjects} topics={topics} />
    </div>
  );
}
