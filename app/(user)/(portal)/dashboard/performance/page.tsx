import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Performance" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Performance" />
      <EmptyState title="Coming soon" description="Your scores and progress over time will appear here." />
    </div>
  );
}
