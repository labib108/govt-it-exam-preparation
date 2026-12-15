import { cn } from "@/shared/utils/cn";
import { Card, CardContent } from "./card";

const TONES = { default: "text-foreground", success: "text-success", danger: "text-danger" } as const;

/** One headline number with a label and optional hint. Tone colors the number only for meaning (correct, wrong). */
export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  testId,
}: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: keyof typeof TONES;
  testId?: string;
}) {
  return (
    <Card className="gap-0 py-0">
      <CardContent className="flex flex-col gap-1 p-5">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("text-3xl font-semibold tabular-nums", TONES[tone])} data-testid={testId}>
          {value}
        </p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}
