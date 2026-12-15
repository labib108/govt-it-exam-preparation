import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Referral program" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Referral program" />
      <EmptyState title="Coming soon" description="Invite friends and earn rewards. This is coming soon." />
    </div>
  );
}
