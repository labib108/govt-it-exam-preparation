import { connection } from "next/server";
import { Suspense } from "react";
import { ATTEMPT_LIST, pageAttempts } from "@/modules/scoring";
import { TableSkeleton } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { parseListParams } from "@/shared/utils/list-params";
import { AttemptsTable } from "./_components/attempts-table";

export const metadata = { title: "My attempts" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function AttemptsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="My attempts" description="Every exam you have finished. Open one to review each question." />
      <Suspense fallback={<TableSkeleton />}>
        <Attempts searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// Reads the session, so it renders at request time under Suspense.
async function Attempts({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = parseListParams(await searchParams, ATTEMPT_LIST);
  const { rows, total, page } = await pageAttempts(params);
  return <AttemptsTable rows={rows} total={total} page={page} params={params} />;
}
