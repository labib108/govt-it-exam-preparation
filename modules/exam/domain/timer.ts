/** Timestamps are epoch milliseconds. The server clock is the only authority. */

export const remainingMs = (endsAtMs: number, nowMs: number): number => Math.max(0, endsAtMs - nowMs);

export const isExpired = (endsAtMs: number, nowMs: number): boolean => nowMs > endsAtMs;

export type AttemptStatus = "running" | "submitted" | "auto_submitted";

/** An answer is accepted only while the attempt is running and before ends_at. */
export const canAnswer = (status: AttemptStatus, endsAtMs: number, nowMs: number): boolean =>
  status === "running" && !isExpired(endsAtMs, nowMs);

/** Browser clock error: add this to Date.now() to get server time. */
export const serverOffsetMs = (serverNowMs: number, clientNowMs: number): number => serverNowMs - clientNowMs;

export type TimerLevel = "normal" | "warning" | "danger";

/** Under 10 minutes warns; under 2 minutes is danger. */
export function timerLevel(remaining: number): TimerLevel {
  if (remaining <= 2 * 60_000) return "danger";
  if (remaining <= 10 * 60_000) return "warning";
  return "normal";
}

export function formatClock(remaining: number): string {
  const total = Math.ceil(remaining / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${two(m)}:${two(s)}`;
}
