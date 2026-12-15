import { Suspense } from "react";
import { ExamList } from "@/modules/exam";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = { title: "Question bank" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <ExamList
        title="Question bank"
        description="Practise questions from the question bank."
        kinds={["subject_custom"]}
        emptyTitle="No question bank exams yet"
        questionBank="only"
      />
    </Suspense>
  );
}
