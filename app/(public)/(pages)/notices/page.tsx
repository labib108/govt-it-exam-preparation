import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listPublishedNotices } from "@/modules/catalog";

export const metadata = {
  title: "Notices",
  description: "News and notices about the exam and this site.",
};

export default function NoticesPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Notices</h1>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <NoticeList />
      </Suspense>
    </div>
  );
}

async function NoticeList() {
  await connection();
  const notices = await listPublishedNotices();
  if (notices.length === 0) return <p className="text-muted">No notices yet.</p>;
  return (
    <ul className="divide-y divide-border rounded-control border border-border">
      {notices.map((n) => (
        <li key={n.slug}>
          <Link href={`/notices/${n.slug}`} className="block px-4 py-3 hover:bg-surface">
            <span className="font-medium">{n.title}</span>
            <span className="block text-sm text-muted">{n.created_at.slice(0, 10)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
