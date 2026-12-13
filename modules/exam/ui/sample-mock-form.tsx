"use client";

import { startTransition, useActionState } from "react";
import { Alert } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import type { SampleQuestion } from "@/modules/catalog";
import { submitSampleMock, type SampleState } from "../actions/sample-mock";

export function SampleMockForm({ token, questions }: { token: string; questions: SampleQuestion[] }) {
  const [state, dispatch, pending] = useActionState<SampleState, FormData>(submitSampleMock, {});
  const review = new Map(state.review?.map((r) => [r.questionId, r]));
  const done = !!state.score;

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => dispatch(data));
      }}
    >
      <input type="hidden" name="token" value={token} />
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.score && (
        <Alert tone="success">
          <span data-testid="sample-score">
            You got {state.score.correct} of {questions.length} correct. {state.score.wrong} wrong, {state.score.skipped} skipped.
          </span>
        </Alert>
      )}

      <ol className="space-y-6">
        {questions.map((q, i) => {
          const r = review.get(q.id);
          return (
            <li key={q.id}>
              <fieldset className="space-y-2" disabled={done}>
                <legend className="mb-2 text-base">
                  <span className="text-muted">{i + 1}.</span> <span className="whitespace-pre-wrap">{q.text}</span>
                </legend>
                {q.options.map((o) => {
                  const right = r?.correctOptionId === o.id;
                  const mine = r?.chosenOptionId === o.id;
                  const tone = right ? "border-success bg-success-bg" : mine ? "border-danger bg-danger-bg" : "border-border";
                  return (
                    <label key={o.id} className={`flex min-h-11 items-start gap-3 rounded-control border px-4 py-3 ${tone}`}>
                      <input type="radio" name={`q_${q.id}`} value={o.id} className="mt-1 size-4 accent-primary" />
                      <span>
                        <span className="font-medium">{o.label}.</span> {o.text}
                        {right && <span className="ml-2 text-sm font-medium text-success">Correct answer</span>}
                        {mine && !right && <span className="ml-2 text-sm font-medium text-danger">Your answer</span>}
                      </span>
                    </label>
                  );
                })}
              </fieldset>
              {r?.explanation && (
                <p className="mt-2 rounded-control bg-surface p-3 text-sm">
                  <span className="font-medium">Explanation: </span>
                  <span className="whitespace-pre-wrap">{r.explanation}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {!done && (
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Checking…" : "Check my answers"}
        </Button>
      )}
    </form>
  );
}
