import Link from "next/link";
import { buttonClass } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = {
  title: "Circular",
  description: "Latest job circulars and exam notices.",
};

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader title="Circular" description="Latest job circulars and exam notices." />
      <div className="rounded-xl border border-border">
        <EmptyState
          title="Coming soon"
          description="Circulars will be listed here. See current notices on the notices page."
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
