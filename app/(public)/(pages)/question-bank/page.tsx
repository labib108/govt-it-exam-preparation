import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listQuestionBankExams } from "@/modules/catalog";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Skeleton } from "@/shared/ui/skeleton";

const DESCRIPTION = "Practice exams built from the question bank. Log in to take them.";

export const metadata = pageMetadata({ title: "Question Bank", description: DESCRIPTION, path: "/question-bank" });

// Logged-out visitors are sent to /login by the proxy; logged-in users land on the exam page.
const EXAM_PAGE = "/dashboard/exams/question-bank";

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Question Bank" description={DESCRIPTION} />
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <Exams />
      </Suspense>
    </div>
  );
}

async function Exams() {
  await connection();
  const exams = await listQuestionBankExams();
  if (exams.length === 0) {
    return (
      <Card>
        <EmptyState title="Question bank coming soon" description="Question bank exams will be published soon." />
      </Card>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {exams.map((e) => (
        <li key={e.id}>
          <Card className="flex items-center justify-between gap-4 p-4">
            <h2 className="text-base font-semibold text-foreground">{e.name}</h2>
            <Button asChild>
              <Link href={EXAM_PAGE}>Exam</Link>
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  );
}
