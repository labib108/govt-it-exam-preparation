import type { Result } from "../queries/result";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/page-header";
import { Section } from "@/shared/ui/section";
import { StatCard } from "@/shared/ui/stat-card";
import { cn } from "@/shared/utils/cn";
import Link from "next/link";
import { AccuracyTable } from "./accuracy-table";

const VERDICT = {
  correct: { label: "Correct", variant: "success" },
  wrong: { label: "Wrong", variant: "danger" },
  skipped: { label: "Skipped", variant: "secondary" },
} as const;

type Question = Result["questions"][number];

/** One answer option in the review: green for the right answer, red for a wrong choice. The text label keeps it from relying on color. */
function ReviewOption({ option, chosen }: { option: Question["options"][number]; chosen: boolean }) {
  const tone = option.isCorrect ? "border-success bg-success-bg" : chosen ? "border-danger bg-danger-bg" : "border-border";
  return (
    <li className={cn("rounded-lg border px-4 py-2", tone)}>
      <span className="font-medium">{option.label}.</span> {option.text}
      {option.isCorrect && <span className="ml-2 text-sm font-medium text-success">Correct answer</span>}
      {chosen && !option.isCorrect && <span className="ml-2 text-sm font-medium text-danger">Your answer</span>}
      {chosen && option.isCorrect && <span className="ml-2 text-sm text-muted">(your answer)</span>}
    </li>
  );
}

function ReviewCard({ q }: { q: Question }) {
  const kind = q.chosenOptionId === null ? "skipped" : q.isCorrect ? "correct" : "wrong";
  const v = VERDICT[kind];
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">
            Question {q.position} · {q.subjectName} › {q.topicName}
          </p>
          <Badge variant={v.variant}>{v.label}</Badge>
        </div>
        <p className="whitespace-pre-wrap text-base">{q.text}</p>
        <ul className="flex flex-col gap-2">
          {q.options.map((o) => (
            <ReviewOption key={o.id} option={o} chosen={o.id === q.chosenOptionId} />
          ))}
        </ul>
        {kind === "skipped" && <p className="text-sm text-muted">You did not answer this question.</p>}
        {q.explanation && (
          <div className="rounded-lg bg-surface p-3 text-sm">
            <p className="font-medium">Explanation</p>
            <p className="whitespace-pre-wrap">{q.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ResultView({ result }: { result: Result }) {
  const { attempt, questions } = result;
  const when = new Date(attempt.startedAt).toISOString().slice(0, 10);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Result"
        description={`${attempt.templateName} · ${when}${attempt.status === "auto_submitted" ? " · Time ran out, submitted automatically" : ""}`}
        action={
          <Button asChild variant="secondary">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />

      <section aria-label="Score" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Score" value={attempt.score} hint={`out of ${result.maxScore}`} testId="score" />
        <StatCard label="Correct" value={attempt.correct} tone="success" testId="correct" />
        <StatCard label="Wrong" value={attempt.wrong} tone="danger" hint={`minus ${attempt.negativeMark} each`} testId="wrong" />
        <StatCard label="Skipped" value={attempt.skipped} testId="skipped" />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <AccuracyTable title="Accuracy by subject" items={result.bySubject} />
        <AccuracyTable title="Accuracy by topic" items={result.byTopic} />
      </div>

      <Section title="Review every question">
        <ol className="flex flex-col gap-4">
          {questions.map((q) => (
            <li key={q.questionId}>
              <ReviewCard q={q} />
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
