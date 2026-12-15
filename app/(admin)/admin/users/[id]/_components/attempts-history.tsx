import { AttemptStatusBadge, type Dashboard } from "@/modules/scoring";
import { EmptyState } from "@/shared/ui/empty-state";
import { Section } from "@/shared/ui/section";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";

const date = (iso: string) => new Date(iso).toISOString().slice(0, 16).replace("T", " ");

/** Every finished attempt of one user, newest first, with its marks. */
export function AttemptsHistory({ attempts }: { attempts: Dashboard["attempts"] }) {
  return (
    <Section title="Exam history">
      {attempts.length === 0 ? (
        <EmptyState title="No finished exams" description="This user has not finished an exam yet." className="py-6" />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Exam</TableHead>
              <TableHead>Started (UTC)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Correct</TableHead>
              <TableHead className="text-right">Wrong</TableHead>
              <TableHead className="text-right">Skipped</TableHead>
              <TableHead className="text-right">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attempts.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.templateName}</TableCell>
                <TableCell className="tabular-nums">{date(a.startedAt)}</TableCell>
                <TableCell>
                  <AttemptStatusBadge status={a.status} />
                </TableCell>
                <TableCell className="text-right tabular-nums">{a.correct ?? "-"}</TableCell>
                <TableCell className="text-right tabular-nums">{a.wrong ?? "-"}</TableCell>
                <TableCell className="text-right tabular-nums">{a.skipped ?? "-"}</TableCell>
                <TableCell className="text-right tabular-nums">{a.score === null ? "-" : `${a.score} / ${a.totalQuestions}`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  );
}
