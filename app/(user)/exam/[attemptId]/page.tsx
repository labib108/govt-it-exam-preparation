import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { ExamScreen, getExamView } from "@/modules/exam";
import { buttonClass } from "@/shared/ui/button";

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

  if (view.state === "finished") {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Exam finished</h1>
        <p>Your answers are saved. Results come in the next release.</p>
        <Link href="/dashboard" className={buttonClass("primary")}>
          Back to dashboard
        </Link>
      </div>
    );
  }
  return <ExamScreen key={view.attemptId} view={view} />;
}
