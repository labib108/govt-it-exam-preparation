import { connection } from "next/server";
import { Suspense } from "react";
import { DashboardOverview, getDashboard, ChartsSection, RecentAttempts, WeakTopics } from "@/modules/scoring";
import { PageHeader } from "@/shared/ui/page-header";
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
  const dashboard = await getDashboard();
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Dashboard" description="How you are doing." />

      <DashboardOverview overview={dashboard.overview} />

      <ChartsSection dashboard={dashboard} now={new Date().toISOString()} />

      <div className="grid gap-6 lg:grid-cols-2">
        <RecentAttempts attempts={dashboard.attempts} />
        <WeakTopics topics={dashboard.weakTopics} />
      </div>
    </div>
  );
}
