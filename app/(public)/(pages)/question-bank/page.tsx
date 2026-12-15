import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = {
  title: "Question Bank",
  description: "Practice past and model questions by subject and topic.",
};

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Question Bank" description="Practice past and model questions by subject and topic." />
      <div className="rounded-xl border border-border">
        <EmptyState
          title="Coming soon"
          description="The question bank is being organised. Meanwhile, try the free sample mock exam."
          action={
            <Link href="/sample-mock" className={buttonClass("primary")}>
              Try a free sample
            </Link>
          }
        />
      </div>
    </div>
  );
}
