import Link from "next/link";
import { listNotices } from "@/modules/catalog";
import { buttonClass } from "@/shared/ui/button";

export const metadata = { title: "Notices" };

export default async function NoticesAdminPage() {
  const notices = await listNotices();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notices</h1>
        <Link href="/admin/notices/new" className={buttonClass("primary")}>
          Add notice
        </Link>
      </div>
      {notices.length === 0 ? (
        <p className="text-muted">No notices yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
          {notices.map((n) => (
            <li key={n.id}>
              <Link href={`/admin/notices/${n.id}`} className="flex flex-col gap-1 px-4 py-3 hover:bg-surface">
                <span className="text-base text-text">{n.title}</span>
                <span className="text-sm text-muted">
                  {n.is_published ? "Published" : "Draft"} · /notices/{n.slug} · {n.created_at.slice(0, 10)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
