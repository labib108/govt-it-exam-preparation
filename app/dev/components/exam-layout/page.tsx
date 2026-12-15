import { notFound } from "next/navigation";
import { Button } from "@/shared/ui/button";
import { ExamLayout } from "@/shared/ui/layouts/exam-layout";

export const metadata = { title: "ExamLayout demo", robots: { index: false, follow: false } };

/** Design check page for ExamLayout with stub content. A 404 in production. */
export default function ExamLayoutDemo() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <ExamLayout
      title="Demo mock exam"
      status={<p>All answers saved</p>}
      timer={<p className="text-2xl font-semibold tabular-nums">59:12</p>}
      panel={<Button className="w-full">Submit exam</Button>}
    >
      <p className="text-lg">Question text goes here.</p>
    </ExamLayout>
  );
}
