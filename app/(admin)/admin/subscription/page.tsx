import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata = { title: "Subscription" };

export default function SubscriptionPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Subscription" />
      <EmptyState
        title="Payments are not set up yet"
        description="Every user is on the free plan. Plans and paid exams will be managed here later."
      />
    </div>
  );
}
