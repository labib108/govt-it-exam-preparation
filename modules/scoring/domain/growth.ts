export type GrowthPoint = { date: string; percent: number };

/** Score of each marked attempt as a percent of its total, oldest first. */
export function growthPoints(
  attempts: { startedAt: string; score: number | null; totalQuestions: number }[],
): GrowthPoint[] {
  return attempts
    .filter((a) => a.score !== null && a.totalQuestions > 0)
    .map((a) => ({ date: a.startedAt, percent: Math.round((a.score! / a.totalQuestions) * 1000) / 10 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export type DayCount = { date: string; count: number };

/** Attempts started per UTC day for the last `days` days ending on `now`'s day, oldest first. */
export function attemptsPerDay(attempts: { startedAt: string }[], now: Date, days: number): DayCount[] {
  const counts = new Map<string, number>();
  for (const a of attempts) {
    const d = a.startedAt.slice(0, 10);
    counts.set(d, (counts.get(d) ?? 0) + 1);
  }
  const out: DayCount[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 86_400_000).toISOString().slice(0, 10);
    out.push({ date, count: counts.get(date) ?? 0 });
  }
  return out;
}

export type Period = "daily" | "weekly" | "monthly";

/** How many buckets each period shows. */
export const PERIOD_SPAN: Record<Period, number> = { daily: 14, weekly: 12, monthly: 12 };

const DAY = 86_400_000;

/** Start date (YYYY-MM-DD, UTC) of the day, Monday-first week or month holding `d`. */
function bucketStart(d: Date, period: Period): Date {
  const day = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  if (period === "weekly") return new Date(day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY);
  if (period === "monthly") return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  return day;
}

/** Attempts started per UTC day, week (Monday start) or month, ending at the one holding `now`, oldest first. */
export function attemptsPerPeriod(attempts: { startedAt: string }[], now: Date, period: Period): DayCount[] {
  const key = (d: Date) => d.toISOString().slice(0, 10);
  const counts = new Map<string, number>();
  for (const a of attempts) {
    const k = key(bucketStart(new Date(a.startedAt), period));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const span = PERIOD_SPAN[period];
  const current = bucketStart(now, period);
  const out: DayCount[] = [];
  for (let i = span - 1; i >= 0; i--) {
    const start =
      period === "monthly"
        ? new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - i, 1))
        : new Date(current.getTime() - i * (period === "weekly" ? 7 : 1) * DAY);
    const date = key(start);
    out.push({ date, count: counts.get(date) ?? 0 });
  }
  return out;
}
