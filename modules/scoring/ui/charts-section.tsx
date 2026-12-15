import { Section } from "@/shared/ui/section";
import type { Dashboard } from "../queries/dashboard";
import { BreakdownChart } from "./breakdown-chart";
import { DailyAttemptsChart } from "./daily-attempts-chart";
import { GrowthChart } from "./growth-chart";

const LEGEND = [
  { label: "Correct", color: "bg-success" },
  { label: "Wrong", color: "bg-danger" },
  { label: "Skipped", color: "bg-border" },
];

/** All four dashboard charts in one section, with the legend for the bar charts on top. */
export function ChartsSection({ dashboard, now, title = "Your progress" }: { dashboard: Dashboard; now: string; title?: string }) {
  return (
    <Section title={title}>
      <ul aria-label="Legend" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {LEGEND.map((l) => (
          <li key={l.label} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-3 rounded-sm ${l.color}`} />
            {l.label}
          </li>
        ))}
      </ul>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GrowthChart attempts={dashboard.attempts} />
        <DailyAttemptsChart attempts={dashboard.attempts.map((a) => ({ startedAt: a.startedAt }))} now={now} />
        <BreakdownChart title="Questions by topic" items={dashboard.topics} />
        <BreakdownChart title="Questions by subject" items={dashboard.subjects} />
      </div>
    </Section>
  );
}
