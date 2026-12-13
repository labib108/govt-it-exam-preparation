import Link from "next/link";
import type { Dashboard } from "../queries/dashboard";
import { Card } from "@/shared/ui/legacy-card";
import { AccuracyList } from "./result-view";

const STATUS = { submitted: "Submitted", auto_submitted: "Time up, submitted" } as const;

export function DashboardOverview({ overview }: { overview: Dashboard["overview"] }) {
  const items = [
    ["Attempts", overview.count],
    ["Average score", overview.average],
    ["Best score", overview.best],
  ] as const;
  return (
    <section aria-label="Overview" className="grid gap-4 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <Card key={label}>
          <p className="text-sm text-muted">{label}</p>
          <p className="text-2xl font-semibold">{value}</p>
        </Card>
      ))}
    </section>
  );
}

export function MyAttempts({ attempts }: { attempts: Dashboard["attempts"] }) {
  return (
    <section aria-labelledby="attempts-title" className="space-y-3">
      <h2 id="attempts-title" className="text-lg font-semibold">
        My attempts
      </h2>
      {attempts.length === 0 ? (
        <p className="text-muted">You have not finished an exam yet.</p>
      ) : (
        <ul className="divide-y divide-border rounded-control border border-border">
          {attempts.map((a) => (
            <li key={a.id}>
              <Link href={`/results/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-surface">
                <span>
                  <span className="font-medium">{a.templateName}</span>
                  <span className="block text-sm text-muted">
                    {STATUS[a.status]} · {new Date(a.startedAt).toISOString().slice(0, 10)}
                  </span>
                </span>
                <span className="text-sm">
                  Score <strong>{a.score ?? "-"}</strong> · {a.correct ?? 0} correct · {a.wrong ?? 0} wrong · {a.skipped ?? 0} skipped
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function WeakTopics({ topics }: { topics: Dashboard["weakTopics"] }) {
  if (topics.length === 0) {
    return (
      <section aria-labelledby="weak-title" className="space-y-3">
        <h2 id="weak-title" className="text-lg font-semibold">
          Weak topics
        </h2>
        <p className="text-muted">Finish an exam to see which topics need more practice.</p>
      </section>
    );
  }
  return <AccuracyList title="Weak topics" items={topics} />;
}
