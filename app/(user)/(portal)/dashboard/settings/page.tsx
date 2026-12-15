import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Settings" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" />
      <EmptyState title="Coming soon" description="Account settings are coming soon." />
    </div>
  );
}
