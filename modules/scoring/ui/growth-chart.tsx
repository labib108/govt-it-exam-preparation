import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { growthPoints } from "../domain/growth";
import type { Dashboard } from "../queries/dashboard";

const TICKS = [100, 50, 0];

/** Line chart of score percent by attempt number, oldest to newest. Fluid width, fixed height. */
export function GrowthChart({ attempts }: { attempts: Dashboard["attempts"] }) {
  const pts = growthPoints(attempts);
  const lo = Math.min(0, ...pts.map((p) => p.percent));
  // Positions in percent of the plot box (0 = top / left).
  const top = (v: number) => (1 - (v - lo) / (100 - lo)) * 100;
  const left = (i: number) => (pts.length === 1 ? 50 : 4 + (i / (pts.length - 1)) * 92);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${left(i).toFixed(2)} ${top(p.percent).toFixed(2)}`).join(" ");
  const summary = pts.map((p, i) => `Attempt ${i + 1}: ${p.percent}%`).join(", ");

  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Score growth</CardTitle>
      </CardHeader>
      <CardContent>
        {pts.length === 0 ? (
          <EmptyState title="No data yet" description="Finish exams to see your score trend." className="py-6" />
        ) : (
          <div role="img" aria-label={`Score percent by attempt number. ${summary}`} className="flex flex-col gap-2">
            <div className="flex h-56 gap-2">
              <div className="relative w-9 shrink-0 text-xs text-muted">
                <span className="sr-only">Score</span>
                {TICKS.map((t) => (
                  <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ top: `${top(t)}%` }}>
                    {t}%
                  </span>
                ))}
              </div>
              <div className="relative flex-1">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                  {TICKS.map((t) => (
                    <line key={t} x1={0} x2={100} y1={top(t)} y2={top(t)} className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                  ))}
                  {pts.length > 1 && (
                    <path d={line} fill="none" className="stroke-primary" strokeWidth={2} vectorEffect="non-scaling-stroke" />
                  )}
                </svg>
                {pts.map((p, i) => (
                  <span
                    key={p.date + i}
                    title={`Attempt ${i + 1} (${p.date.slice(0, 10)}): ${p.percent}%`}
                    className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-primary"
                    style={{ left: `${left(i)}%`, top: `${top(p.percent)}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="relative ml-11 h-5 text-xs text-muted">
              {pts.map((p, i) => (
                <span key={p.date + i} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${left(i)}%` }}>
                  {i + 1}
                </span>
              ))}
            </div>
            <p className="text-center text-xs text-muted">Attempt number</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
