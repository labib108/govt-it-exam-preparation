import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import type { Accuracy } from "../domain/accuracy";

const SHOW = 8;

/** Horizontal bars: questions asked per subject or topic, split into correct, wrong and skipped. */
export function BreakdownChart({ title, items }: { title: string; items: Accuracy[] }) {
  const rows = items.slice(0, SHOW);
  const max = Math.max(1, ...rows.map((r) => r.total));
  const summary = rows.map((r) => `${r.name}: ${r.total} (${r.correct} correct, ${r.wrong} wrong, ${r.skipped} skipped)`).join("; ");

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <EmptyState title="No data yet" description="Finish exams to see this breakdown." className="py-6" />
        ) : (
          <div>
            <ul aria-label={summary} className="flex flex-col gap-3">
              {rows.map((r) => (
                <li key={r.id} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate">{r.name}</span>
                    <span className="shrink-0 tabular-nums text-muted">{r.total}</span>
                  </div>
                  <div className="h-3 rounded-sm bg-surface">
                    <div className="flex h-full overflow-hidden rounded-sm" style={{ width: `${(r.total / max) * 100}%` }}>
                      <span className="bg-success" style={{ width: `${(r.correct / r.total) * 100}%` }} />
                      <span className="bg-danger" style={{ width: `${(r.wrong / r.total) * 100}%` }} />
                      <span className="bg-border" style={{ width: `${(r.skipped / r.total) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
