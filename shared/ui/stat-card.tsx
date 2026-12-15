import { cn } from "@/shared/utils/cn";
import { Card, CardContent } from "./card";

const TONES = {
  default: "text-3xl font-semibold text-foreground",
  success: "text-3xl font-semibold text-success",
  danger: "text-3xl font-semibold text-danger",
  brand: "font-display text-4xl font-extrabold text-primary",
} as const;

/** One headline number with a label and optional hint. Tone colors the number: success/danger only for meaning (correct, wrong); brand for marketing numbers on public pages. */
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
    <Card
      className={cn(
        "h-full gap-0 py-0",
        tone === "brand" &&
          "transition duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      <CardContent
        className={cn(
          "flex h-full flex-col justify-between gap-2 p-5",
          // Marketing numbers: centered, number above label.
          tone === "brand" && "flex-col-reverse items-center justify-center gap-3 text-center",
        )}
      >
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("tabular-nums", TONES[tone])} data-testid={testId}>
          {value}
        </p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}
