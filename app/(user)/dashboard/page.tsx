import { connection } from "next/server";
import { Suspense } from "react";
import { listExams, StartButton } from "@/modules/exam";
import { DashboardOverview, getDashboard, MyAttempts, WeakTopics } from "@/modules/scoring";
import { Card } from "@/shared/ui/legacy-card";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <Dashboard />
    </Suspense>
  );
}

// Reads the session and the clock, so it renders at request time under Suspense.
async function Dashboard() {
  await connection();
  const [{ templates, running }, dashboard] = await Promise.all([listExams(), getDashboard()]);
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <DashboardOverview overview={dashboard.overview} />

      <section aria-labelledby="exams-title" className="space-y-3">
        <h2 id="exams-title" className="text-lg font-semibold">
          Mock exams
        </h2>
        {templates.length === 0 && <p className="text-muted">No exams are published yet.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {templates.map((t) => (
            <Card key={t.id} className="space-y-3">
              <h3 className="font-semibold">{t.name}</h3>
              <p className="text-sm text-muted">
                {t.total_questions} questions Â· {t.duration_minutes} minutes Â· {t.negative_mark} negative mark
                {t.required_plan === "paid" && " Â· Paid plan"}
              </p>
              <StartButton templateId={t.id} resume={!!running[t.id]} />
            </Card>
          ))}
        </div>
      </section>

      <MyAttempts attempts={dashboard.attempts} />

      <WeakTopics topics={dashboard.weakTopics} />
    </div>
  );
}
