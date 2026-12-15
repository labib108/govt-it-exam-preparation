import { pageMetadata } from "@/shared/config/seo";
import { ComingSoon } from "../_components/coming-soon";

export const metadata = pageMetadata({ title: "Question Bank", description: "Practice questions grouped by subject and topic.", path: "/question-bank" });

export default function Page() {
  return <ComingSoon title="Question Bank" description="Practice questions grouped by subject and topic." note="The public question bank is being prepared. The syllabus page lists the subjects covered." />;
}
