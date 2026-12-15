import { connection } from "next/server";
import { Suspense } from "react";
import { ExamCard, listExams } from "@/modules/exam";
import { DashboardOverview, getDashboard, RecentAttempts, WeakTopics } from "@/modules/scoring";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Section } from "@/shared/ui/section";
import { Skeleton } from "@/shared/ui/skeleton";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64" />}>
      <Dashboard />
    </Suspense>
  );
}

// Reads the session and the clock, so it renders at request time under Suspense.
async function Dashboard() {
  await connection();
  const [{ templates, running, options }, dashboard] = await Promise.all([listExams(), getDashboard()]);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" description="Your mock exams and how you are doing." />

      <DashboardOverview overview={dashboard.overview} />

      <Section title="Mock exams">
        {templates.length === 0 ? (
          <EmptyState title="No exams are published yet" description="New mock exams will appear here." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {templates.map((t) => (
              <ExamCard key={t.id} template={t} resume={!!running[t.id]} options={options} />
            ))}
          </div>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentAttempts attempts={dashboard.attempts} />
        <WeakTopics topics={dashboard.weakTopics} />
      </div>
    </div>
  );
}
