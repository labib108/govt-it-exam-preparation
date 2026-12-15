import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listPublishedNotices } from "@/modules/catalog";
import { pageMetadata } from "@/shared/config/seo";
import { Card } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = pageMetadata({
  title: "Notices",
  description: "News and notices about the exam and this site.",
  path: "/notices",
});

export default function NoticesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Notices" description="News and notices about the exam and this site." />
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <NoticeList />
      </Suspense>
    </div>
  );
}

async function NoticeList() {
  await connection();
  const notices = await listPublishedNotices();
  if (notices.length === 0) {
    return (
      <Card>
        <EmptyState title="No notices yet" description="New notices will appear here." />
      </Card>
    );
  }
  return (
    <Card className="gap-0 py-0">
      <ul className="divide-y divide-border">
        {notices.map((n) => (
          <li key={n.slug}>
            <Link href={`/notices/${n.slug}`} className="block px-6 py-4 hover:bg-surface">
              <span className="font-medium text-foreground">{n.title}</span>
              <span className="block text-sm text-muted-foreground">{n.created_at.slice(0, 10)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
