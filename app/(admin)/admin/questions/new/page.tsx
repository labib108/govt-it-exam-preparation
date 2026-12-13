import { listSubjects, listTopics } from "@/modules/catalog";
import { QuestionForm } from "../question-form";

export const metadata = { title: "New question" };

export default async function NewQuestionPage() {
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New question</h1>
      {topics.length === 0 ? (
        <p className="text-muted">Add a subject and topic first.</p>
      ) : (
        <QuestionForm subjects={subjects} topics={topics} />
      )}
    </div>
  );
}
