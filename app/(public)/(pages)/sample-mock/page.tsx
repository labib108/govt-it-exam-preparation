import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { loadSampleMock, SAMPLE_SIZE, SampleMockForm } from "@/modules/exam";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Separator } from "@/shared/ui/separator";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = pageMetadata({
  title: "Free sample mock",
  description: "Try 10 random practice questions with no account. See the score and explanations at once.",
  path: "/sample-mock",
});

export default function SampleMockPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Free sample mock"
        description={`${SAMPLE_SIZE} random questions, no account and no timer. Choose your answers, then check them.`}
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Sample />
      </Suspense>
    </div>
  );
}

// Random on every visit, so it renders at request time.
async function Sample() {
  await connection();
  const mock = await loadSampleMock();
  if (mock.questions.length === 0) {
    return (
      <Card>
        <EmptyState title="No questions yet" description="No questions are available yet. Please check back soon." />
      </Card>
    );
  }
  return (
    <>
      <SampleMockForm token={mock.token} questions={mock.questions} />
      <Separator />
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span>Want a full 100-question timed mock?</span>
        <Button asChild variant="secondary">
          <Link href="/signup">Create a free account</Link>
        </Button>
      </div>
    </>
  );
}
