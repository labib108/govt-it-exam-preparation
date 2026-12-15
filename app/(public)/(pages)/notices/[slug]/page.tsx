import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getPublishedNotice } from "@/modules/catalog";
import { pageMetadata } from "@/shared/config/seo";
import { Button } from "@/shared/ui/button";
import { PageHeader } from "@/shared/ui/page-header";
import { Prose } from "@/shared/ui/prose";
import { Skeleton } from "@/shared/ui/skeleton";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata({ title: "Notice", description: "A notice about the exam and this site.", path: `/notices/${slug}` });
}

export default function NoticePage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full" />}>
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
    <article className="space-y-6">
      <Button asChild variant="link" className="px-0">
        <Link href="/notices">All notices</Link>
      </Button>
      <PageHeader title={notice.title} description={notice.created_at.slice(0, 10)} />
      {/* plain text, shown as written: no HTML is rendered */}
      <Prose plain>{notice.body}</Prose>
    </article>
  );
}
