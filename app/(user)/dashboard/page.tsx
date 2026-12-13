import { connection } from "next/server";
import { Suspense } from "react";
import { listExams, StartButton } from "@/modules/exam";
import { Card } from "@/shared/ui/card";

export const metadata = { title: "Dashboard" };

const STATUS = { running: "In progress", submitted: "Submitted", auto_submitted: "Time up, submitted" } as const;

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
  const { templates, running, attempts } = await listExams();
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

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

      <section aria-labelledby="attempts-title" className="space-y-3">
        <h2 id="attempts-title" className="text-lg font-semibold">
          My attempts
        </h2>
        {attempts.length === 0 ? (
          <p className="text-muted">You have not taken an exam yet.</p>
        ) : (
          <ul className="divide-y divide-border rounded-control border border-border">
            {attempts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>{a.template_name}</span>
                <span className="text-sm text-muted">
                  {STATUS[a.status]} Â· {new Date(a.started_at).toISOString().slice(0, 10)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
