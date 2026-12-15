import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = {
  title: "Courses",
  description: "Structured exam courses for Bangladesh Bank and other government jobs.",
};

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Courses" description="Structured exam courses for Bangladesh Bank and other government jobs." />
      <div className="rounded-xl border border-border">
        <EmptyState
          title="Coming soon"
          description="Courses are being prepared. Meanwhile, try the free sample mock exam."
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
