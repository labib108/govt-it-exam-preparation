import { notFound } from "next/navigation";
import { listSubjects, listTopics, TopicForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Edit topic" };

export default async function EditTopicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  const topic = topics.find((t) => t.id === id);
  if (!topic) notFound();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Edit topic" description={topic.name} />
      <TopicForm subjects={subjects} topic={topic} />
    </div>
  );
}
