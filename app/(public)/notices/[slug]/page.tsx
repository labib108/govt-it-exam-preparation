import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPublishedNotice } from "@/modules/catalog";

export const metadata = { title: "Notice" };

type Params = Promise<{ slug: string }>;

export default function NoticePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Notice params={params} />
    </Suspense>
  );
}

async function Notice({ params }: { params: Params }) {
  await connection();
  const { slug } = await params;
  const notice = await getPublishedNotice(slug);
  if (!notice) notFound();
  return (
    <article className="max-w-2xl space-y-4">
      <Link href="/notices" className="inline-flex min-h-11 items-center text-sm text-primary underline">
        All notices
      </Link>
      <h1 className="text-2xl font-semibold">{notice.title}</h1>
      <p className="text-sm text-muted">{notice.created_at.slice(0, 10)}</p>
      {/* plain text, shown as written: no HTML is rendered */}
      <div className="whitespace-pre-wrap">{notice.body}</div>
    </article>
  );
}
