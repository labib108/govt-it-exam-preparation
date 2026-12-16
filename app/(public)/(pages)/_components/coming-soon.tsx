import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";

/** Placeholder for sections that are not open yet. Shared by the four "coming soon" pages. */
export function ComingSoon({ title, description, note }: { title: string; description: string; note: string }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          title="Coming soon"
          description={note}
          action={
            <Button asChild>
              <Link href="/questions">See sample questions</Link>
            </Button>
          }
        />
      </Card>
    </div>
  );
}
