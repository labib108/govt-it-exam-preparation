import { Suspense } from "react";
import { TopicExamList } from "@/modules/exam";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = { title: "Topic wise exams" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <TopicExamList />
    </Suspense>
  );
}
