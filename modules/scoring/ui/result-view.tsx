import type { Accuracy } from "../domain/accuracy";
import type { Result } from "../queries/result";
import { Card } from "@/shared/ui/legacy-card";

export function AccuracyList({ title, items }: { title: string; items: Accuracy[] }) {
  return (
    <section aria-label={title} className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ul className="divide-y divide-border rounded-control border border-border">
        {items.map((a) => (
          <li key={a.id} className="space-y-2 px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-medium">{a.name}</span>
              <span className="text-sm text-muted">
                {a.correct} of {a.total} correct · {a.percent}%
              </span>
            </div>
            <div className="h-2 rounded-control bg-surface" aria-hidden="true">
              <div className="h-2 rounded-control bg-primary" style={{ width: `${a.percent}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

const verdict = {
  correct: { label: "Correct", className: "border-success bg-success-bg text-success" },
  wrong: { label: "Wrong", className: "border-danger bg-danger-bg text-danger" },
  skipped: { label: "Skipped", className: "border-border bg-surface text-muted" },
} as const;

export function ResultView({ result }: { result: Result }) {
  const { attempt, questions } = result;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Result</h1>
        <p className="text-muted">
          {attempt.templateName} · {new Date(attempt.startedAt).toISOString().slice(0, 10)}
          {attempt.status === "auto_submitted" && " · Time ran out, submitted automatically"}
        </p>
      </div>

      <section aria-label="Score" className="grid gap-4 sm:grid-cols-4">
        <Card className="sm:col-span-1">
          <p className="text-sm text-muted">Score</p>
          <p className="text-3xl font-semibold" data-testid="score">
            {attempt.score}
          </p>
          <p className="text-sm text-muted">out of {result.maxScore}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Correct</p>
          <p className="text-2xl font-semibold text-success" data-testid="correct">
            {attempt.correct}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Wrong</p>
          <p className="text-2xl font-semibold text-danger" data-testid="wrong">
            {attempt.wrong}
          </p>
          <p className="text-sm text-muted">minus {attempt.negativeMark} each</p>
        </Card>
        <Card>
          <p className="text-sm text-muted">Skipped</p>
          <p className="text-2xl font-semibold" data-testid="skipped">
            {attempt.skipped}
          </p>
        </Card>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <AccuracyList title="Accuracy by subject" items={result.bySubject} />
        <AccuracyList title="Accuracy by topic" items={result.byTopic} />
      </div>

      <section aria-label="Review" className="space-y-4">
        <h2 className="text-lg font-semibold">Review every question</h2>
        <ol className="space-y-4">
          {questions.map((q) => {
            const kind = q.chosenOptionId === null ? "skipped" : q.isCorrect ? "correct" : "wrong";
            const v = verdict[kind];
            return (
              <li key={q.questionId}>
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted">
                      Question {q.position} · {q.subjectName} › {q.topicName}
                    </p>
                    <span className={`rounded-control border px-2 py-0.5 text-sm font-medium ${v.className}`}>{v.label}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-base">{q.text}</p>
                  <ul className="space-y-2">
                    {q.options.map((o) => {
                      const chosen = o.id === q.chosenOptionId;
                      const tone = o.isCorrect
                        ? "border-success bg-success-bg"
                        : chosen
                          ? "border-danger bg-danger-bg"
                          : "border-border";
                      return (
                        <li key={o.id} className={`rounded-control border px-4 py-2 ${tone}`}>
                          <span className="font-medium">{o.label}.</span> {o.text}
                          {o.isCorrect && <span className="ml-2 text-sm font-medium text-success">Correct answer</span>}
                          {chosen && !o.isCorrect && <span className="ml-2 text-sm font-medium text-danger">Your answer</span>}
                          {chosen && o.isCorrect && <span className="ml-2 text-sm text-muted">(your answer)</span>}
                        </li>
                      );
                    })}
                  </ul>
                  {kind === "skipped" && <p className="text-sm text-muted">You did not answer this question.</p>}
                  {q.explanation && (
                    <div className="rounded-control bg-surface p-3 text-sm">
                      <p className="font-medium">Explanation</p>
                      <p className="whitespace-pre-wrap">{q.explanation}</p>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
