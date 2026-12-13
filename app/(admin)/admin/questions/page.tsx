import Link from "next/link";
import { deleteQuestions, listQuestions, listSubjects, listTopics, QUESTION_SORTS } from "@/modules/catalog";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { QuestionsTable } from "./_components/questions-table";

export const metadata = { title: "Questions" };

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = parseListParams(await searchParams, {
    sorts: QUESTION_SORTS,
    defaultSort: "created_at",
    defaultDir: "desc",
    filters: ["subject", "topic", "difficulty"],
  });
  const difficulty = Number(params.filters.difficulty);
  const [list, subjects, topicOptions] = await Promise.all([
    listQuestions({
      search: params.q || undefined,
      subjectId: params.filters.subject,
      topicId: params.filters.topic,
      difficulty: [1, 2, 3].includes(difficulty) ? difficulty : undefined,
      page: params.page,
      pageSize: params.pageSize,
      sort: params.sort as (typeof QUESTION_SORTS)[number],
      dir: params.dir,
    }),
    listSubjects(),
    listTopics({ subjectId: params.filters.subject }),
  ]);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Questions"
        description="The question bank. Students never see correct answers until an exam is finished."
        action={
          <>
            <Button asChild variant="secondary">
              <Link href="/admin/imports/new">Import CSV</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/questions/new">Add question</Link>
            </Button>
          </>
        }
      />
      <QuestionsTable
        rows={list.rows}
        total={list.total}
        page={list.page}
        params={params}
        subjects={subjects.map((s) => ({ value: s.id, label: s.name }))}
        topics={topicOptions.map((t) => ({ value: t.id, label: t.name }))}
        onDelete={deleteQuestions}
      />
    </div>
  );
}
