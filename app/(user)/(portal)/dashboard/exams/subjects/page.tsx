import { Suspense } from "react";
import { ExamList } from "@/modules/exam";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = { title: "Subject wise exams" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <ExamList
        title="Subject wise exams"
        description="Practise a whole subject."
        kinds={["subject_random", "subject_custom", "legacy_mix"]}
        emptyTitle="No subject wise exams yet"
        questionBank="exclude"
      />
    </Suspense>
  );
}
