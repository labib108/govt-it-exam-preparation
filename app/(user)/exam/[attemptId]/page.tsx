import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { ExamScreen, getExamView } from "@/modules/exam";

export const metadata = { title: "Exam" };

type Params = Promise<{ attemptId: string }>;

export default function ExamPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="text-muted">Loading exam…</p>}>
      <Exam params={params} />
    </Suspense>
  );
}

// Reads the session and the clock, so it renders at request time under Suspense.
async function Exam({ params }: { params: Params }) {
  await connection();
  const { attemptId } = await params;
  if (!z.uuid().safeParse(attemptId).success) notFound();
  const view = await getExamView(attemptId);
  if (!view) notFound();

  // A finished attempt goes to its result (marked on first read).
  if (view.state === "finished") redirect(`/results/${view.attemptId}`);
  return <ExamScreen key={view.attemptId} view={view} />;
}
