import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { loadSampleMock, SAMPLE_SIZE, SampleMockForm } from "@/modules/exam";
import { buttonClass } from "@/shared/ui/button";

export const metadata = {
  title: "Free sample mock",
  description: "Try 10 random practice questions with no account. See the score and explanations at once.",
};

export default function SampleMockPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Free sample mock</h1>
        <p className="text-muted">
          {SAMPLE_SIZE} random questions, no account and no timer. Choose your answers, then check them.
        </p>
      </div>
      <Suspense fallback={<p className="text-muted">Loading questions…</p>}>
        <Sample />
      </Suspense>
    </div>
  );
}

// Random on every visit, so it renders at request time.
async function Sample() {
  await connection();
  const mock = await loadSampleMock();
  if (mock.questions.length === 0) return <p className="text-muted">No questions are available yet.</p>;
  return (
    <>
      <SampleMockForm token={mock.token} questions={mock.questions} />
      <p className="border-t border-border pt-4 text-sm text-muted">
        Want a full 100-question timed mock?{" "}
        <Link href="/signup" className={buttonClass("secondary", "ml-2")}>
          Create a free account
        </Link>
      </p>
    </>
  );
}
