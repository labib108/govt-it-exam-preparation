import { listSubjects, TopicForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add topic" };

export default async function NewTopicPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Add topic" description="Pick a subject, then name the topic. Questions are filed under topics." />
      <TopicForm subjects={await listSubjects()} />
    </div>
  );
}
