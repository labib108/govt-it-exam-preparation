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
  questionBank,
}: {
  title: string;
  description: string;
  kinds: Kind[];
  emptyTitle: string;
  /** "only": exams on the Question Bank subject; "exclude": all the others. Omit for no split. */
  questionBank?: "only" | "exclude";
}) {
  await connection();
  const { templates, running, options } = await listExams();
  const bankId = options.subjects.find((s) => s.name.trim().toLowerCase() === "question bank")?.id;
  const onBank = (t: (typeof templates)[number]) => !!bankId && t.kind === "subject_custom" && t.config.subject_id === bankId;
  const shown = templates.filter(
    (t) => kinds.includes(t.kind) && (questionBank === "only" ? onBank(t) : questionBank === "exclude" ? !onBank(t) : true),
  );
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
