import { Badge } from "@/shared/ui/badge";
import { attemptStatus, type FinishedStatus } from "../domain/attempt-status";

export function AttemptStatusBadge({ status }: { status: FinishedStatus }) {
  const s = attemptStatus(status);
  return <Badge variant={s.tone}>{s.label}</Badge>;
}
