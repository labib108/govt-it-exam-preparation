import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { getResult, ResultView } from "@/modules/scoring";
import { buttonClass } from "@/shared/ui/button";

export const metadata = { title: "Result" };

type Params = Promise<{ attemptId: string }>;

export default function ResultPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="text-muted">Loading result…</p>}>
      <Result params={params} />
    </Suspense>
  );
}

// Reads the session, so it renders at request time under Suspense.
async function Result({ params }: { params: Params }) {
  await connection();
  const { attemptId } = await params;
  if (!z.uuid().safeParse(attemptId).success) notFound();
  const result = await getResult(attemptId);
  if (!result) notFound();
  return (
    <div className="space-y-6">
      <ResultView result={result} />
      <Link href="/dashboard" className={buttonClass("secondary")}>
        Back to dashboard
      </Link>
    </div>
  );
}
