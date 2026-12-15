import { connection } from "next/server";
import { listExams } from "../queries/attempts";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { ExamCard } from "./exam-card";

type Kind = Awaited<ReturnType<typeof listExams>>["templates"][number]["kind"];

/** Published exams of the given kinds, with start or resume buttons. */
export async function ExamList({
  title,
  description,
  kinds,
  emptyTitle,
}: {
  title: string;
  description: string;
  kinds: Kind[];
  emptyTitle: string;
}) {
  await connection();
  const { templates, running, options } = await listExams();
  const shown = templates.filter((t) => kinds.includes(t.kind));
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} description={description} />
      {shown.length === 0 ? (
        <EmptyState title={emptyTitle} description="New exams will appear here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {shown.map((t) => (
            <ExamCard key={t.id} template={t} resume={!!running[t.id]} options={options} />
          ))}
        </div>
      )}
    </div>
  );
}
