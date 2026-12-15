"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { NativeSelect, NativeSelectOption } from "@/shared/ui/native-select";
import { attemptsPerPeriod, PERIOD_SPAN, type Period } from "../domain/growth";

const LABEL: Record<Period, string> = { daily: "Daily", weekly: "Weekly", monthly: "Monthly" };
const UNIT: Record<Period, string> = { daily: "days", weekly: "weeks", monthly: "months" };

/** Bar chart of exams attempted per day, week or month. `now` comes from the server so both renders agree. */
export function DailyAttemptsChart({ attempts, now }: { attempts: { startedAt: string }[]; now: string }) {
  const [period, setPeriod] = useState<Period>("daily");
  const bars = attemptsPerPeriod(attempts, new Date(now), period);
  const max = Math.max(1, ...bars.map((d) => d.count));
  const ticks = [max, Math.round(max / 2), 0].filter((t, i, a) => a.indexOf(t) === i);
  const span = PERIOD_SPAN[period];
  const fmt = (d: string) => (period === "monthly" ? d.slice(0, 7) : d.slice(5));
  const summary = bars.filter((d) => d.count > 0).map((d) => `${d.date}: ${d.count}`).join(", ");

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle as="h2">Attempts per {period === "daily" ? "day" : period === "weekly" ? "week" : "month"}</CardTitle>
        <NativeSelect size="sm" aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
          {(Object.keys(LABEL) as Period[]).map((p) => (
            <NativeSelectOption key={p} value={p}>
              {LABEL[p]}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </CardHeader>
      <CardContent>
        {attempts.length === 0 ? (
          <EmptyState title="No data yet" description="Finish exams to see your practice." className="py-6" />
        ) : (
          <div role="img" aria-label={`Attempts per ${period}, last ${span} ${UNIT[period]}. ${summary || "none"}`} className="flex flex-col gap-2">
            <div className="flex h-56 gap-2">
              <div className="relative w-9 shrink-0 text-xs text-muted">
                {ticks.map((t) => (
                  <span key={t} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ top: `${(1 - t / max) * 100}%` }}>
                    {t}
                  </span>
                ))}
              </div>
              <div className="relative flex flex-1 items-end gap-1 border-b border-border">
                {ticks.map((t) => (
                  <span key={t} className="absolute inset-x-0 border-t border-border" style={{ top: `${(1 - t / max) * 100}%` }} />
                ))}
                {bars.map((d) => (
                  <div key={d.date} title={`${d.date}: ${d.count}`} className="relative flex h-full flex-1 items-end">
                    <span className="w-full rounded-t-sm bg-primary" style={{ height: `${(d.count / max) * 100}%` }} />
                  </div>
                ))}
              </div>
            </div>
            <div className="ml-11 flex justify-between text-xs text-muted">
              <span>{fmt(bars[0].date)}</span>
              <span>{fmt(bars[bars.length - 1].date)}</span>
            </div>
            <p className="text-center text-xs text-muted">
              {period === "weekly" ? "Week starting" : period === "monthly" ? "Month" : "Date"} (last {span} {UNIT[period]})
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
