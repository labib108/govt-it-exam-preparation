import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Progress } from "@/shared/ui/progress";

type Row = { label: string; value: string };

/** Live read-only recap of the template being edited. Sticks beside the form on wide screens. */
export function TemplateSummary({
  name,
  rows,
  published,
  plan,
  allocated,
  total,
}: {
  name: string;
  rows: Row[];
  published: boolean;
  plan: "free" | "paid";
  /** Questions assigned so far (custom or mix types); null when the type has no split. */
  allocated: number | null;
  total: number;
}) {
  const pct = total > 0 && allocated !== null ? (allocated / total) * 100 : 0;
  return (
    <Card className="gap-4 py-5 shadow-none lg:sticky lg:top-20">
      <CardHeader className="gap-2">
        <CardTitle>Summary</CardTitle>
        <p className="truncate text-sm text-muted-foreground">{name.trim() || "Untitled template"}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant={published ? "success" : "outline"}>{published ? "Published" : "Draft"}</Badge>
          <Badge variant={plan === "paid" ? "warning" : "info"}>{plan === "paid" ? "Paid" : "Free"}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="flex flex-col gap-2 text-sm">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="text-right font-medium text-foreground">{r.value}</dd>
            </div>
          ))}
        </dl>
        {allocated !== null && (
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Questions assigned</span>
              <span>
                {allocated} of {total}
              </span>
            </div>
            <Progress value={pct} label="Questions assigned" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
