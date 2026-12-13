import { listSubjects, TopicForm } from "@/modules/catalog";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Add topic" };

export default async function NewTopicPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeader title="Add topic" />
      <TopicForm subjects={await listSubjects()} />
    </div>
  );
}
