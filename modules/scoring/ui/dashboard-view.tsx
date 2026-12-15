import Link from "next/link";
import type { Dashboard } from "../queries/dashboard";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { StatCard } from "@/shared/ui/stat-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { AccuracyTable } from "./accuracy-table";
import { AttemptStatusBadge } from "./attempt-status-badge";

export function DashboardOverview({ overview }: { overview: Dashboard["overview"] }) {
  return (
    <section aria-label="Overview" className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Attempts" value={overview.count} />
      <StatCard label="Average score" value={overview.average} />
      <StatCard label="Best score" value={overview.best} />
    </section>
  );
}

const RECENT = 5;

/** The latest attempts, each linking to its result, with a link to the full list. */
export function RecentAttempts({ attempts }: { attempts: Dashboard["attempts"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">Recent attempts</CardTitle>
      </CardHeader>
      <CardContent>
        {attempts.length === 0 ? (
          <EmptyState title="No attempts yet" description="Finish a mock exam to see your results here." className="py-6" />
        ) : (
          <div className="flex flex-col gap-3">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts.slice(0, RECENT).map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">
                      <Button asChild variant="link" className="h-11 px-0 font-medium md:h-9">
                        <Link href={`/results/${a.id}`} aria-label={`${a.templateName}, score ${a.score ?? "-"}`}>
                          {a.templateName}
                        </Link>
                      </Button>
                    </TableCell>
                    <TableCell>{new Date(a.startedAt).toISOString().slice(0, 10)}</TableCell>
                    <TableCell>
                      <AttemptStatusBadge status={a.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{a.score ?? "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Button asChild variant="link" className="self-start">
              <Link href="/dashboard/attempts">View all attempts</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function WeakTopics({ topics }: { topics: Dashboard["weakTopics"] }) {
  return <AccuracyTable title="Weak topics" items={topics} empty="Finish an exam to see which topics need more practice." />;
}
