import { connection } from "next/server";
import { listExams } from "../queries/attempts";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { ExamGrid } from "./exam-grid";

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
        <ExamGrid templates={shown} running={running} options={options} />
      )}
    </div>
  );
}
