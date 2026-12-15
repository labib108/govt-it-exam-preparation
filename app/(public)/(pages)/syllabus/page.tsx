import { connection } from "next/server";
import { Suspense } from "react";
import { listSyllabus } from "@/modules/catalog";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = {
  title: "Syllabus",
  description: "Subjects and topics covered by the mock exams.",
};

export default function SyllabusPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Syllabus</h1>
      <Suspense fallback={<p className="text-muted">Loading…</p>}>
        <Subjects />
      </Suspense>
    </div>
  );
}

async function Subjects() {
  await connection();
  const subjects = await listSyllabus();
  if (subjects.length === 0) return <p className="text-muted">The syllabus will be published soon.</p>;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {subjects.map((s) => (
        <Card key={s.id} className="space-y-2">
          <h2 className="font-semibold">{s.name}</h2>
          {s.topics.length === 0 ? (
            <p className="text-sm text-muted">Topics coming soon.</p>
          ) : (
            <ul className="list-disc space-y-1 pl-6 text-sm">
              {s.topics.map((t) => (
                <li key={t.id}>{t.name}</li>
              ))}
            </ul>
          )}
        </Card>
      ))}
    </div>
  );
}
