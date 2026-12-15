import { connection } from "next/server";
import { Suspense } from "react";
import { listSyllabus } from "@/modules/catalog";
import { pageMetadata } from "@/shared/config/seo";
import { BulletList } from "@/shared/ui/bullet-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = pageMetadata({
  title: "Syllabus",
  description: "Subjects and topics covered by the mock exams.",
  path: "/syllabus",
});

export default function SyllabusPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Syllabus" description="Subjects and topics covered by the mock exams." />
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <Subjects />
      </Suspense>
    </div>
  );
}

async function Subjects() {
  await connection();
  const subjects = await listSyllabus();
  if (subjects.length === 0) {
    return (
      <Card>
        <EmptyState title="Syllabus coming soon" description="The syllabus will be published soon." />
      </Card>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {subjects.map((s) => (
        <Card key={s.id}>
          <CardHeader>
            <CardTitle as="h2">{s.name}</CardTitle>
          </CardHeader>
          <CardContent>
            {s.topics.length === 0 ? (
              <p className="text-sm text-muted-foreground">Topics coming soon.</p>
            ) : (
              <BulletList>
                {s.topics.map((t) => (
                  <li key={t.id}>{t.name}</li>
                ))}
              </BulletList>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
