import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = {
  title: "CSE Job Preparation",
  description: "Subject-wise preparation for CSE and ICT government job exams.",
};

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="CSE Job Preparation" description="Subject-wise preparation for CSE and ICT government job exams." />
      <div className="rounded-xl border border-border">
        <EmptyState
          title="Coming soon"
          description="Preparation material for CSE jobs is on the way. Meanwhile, try the free sample mock exam."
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
