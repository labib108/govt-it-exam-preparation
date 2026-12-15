import type { Accuracy } from "../domain/accuracy";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { Progress } from "@/shared/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

/** Accuracy per subject or topic: counts, percent and a meter. */
export function AccuracyTable({ title, items, empty }: { title: string; items: Accuracy[]; empty?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState title={empty ?? "Nothing to show yet"} className="py-6" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="text-right">Correct</TableHead>
                <TableHead className="w-40">Accuracy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="whitespace-normal font-medium">{a.name}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {a.correct} of {a.total}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={a.percent} label={`${a.name} accuracy`} className="min-w-16" />
                      <span className="w-10 text-right text-sm tabular-nums">{a.percent}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
