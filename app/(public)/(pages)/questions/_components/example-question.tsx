"use client";

import { useState } from "react";
import { Card, CardContent } from "@/shared/ui/card";

export type Example = { text: string; options: readonly string[]; answer: number; explanation: string };

/** Static example: pick an option to see the right answer and explanation, styled like the review screen. */
export function ExampleQuestion({ index, q }: { index: number; q: Example }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const done = chosen !== null;
  return (
    <Card>
      <CardContent className="space-y-3 pt-4">
        <h2 className="text-base font-semibold text-foreground">
          {index}. {q.text}
        </h2>
        <div role="radiogroup" aria-label={`Question ${index}`} className="space-y-2">
          {q.options.map((o, j) => {
            const right = done && j === q.answer;
            const wrong = done && j === chosen && j !== q.answer;
            const tone = right ? "border-success bg-success-bg" : wrong ? "border-danger bg-danger-bg" : "border-border hover:bg-surface";
            return (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={chosen === j}
                disabled={done}
                onClick={() => setChosen(j)}
                className={`flex min-h-11 w-full items-start gap-2 rounded-control border px-4 py-3 text-left text-sm ${tone}`}
              >
                <span className="font-medium">{String.fromCharCode(65 + j)}.</span>
                <span>
                  {o}
                  {right && <span className="ml-2 font-medium text-success">Correct answer</span>}
                  {wrong && <span className="ml-2 font-medium text-danger">Your answer</span>}
                </span>
              </button>
            );
          })}
        </div>
        {done && (
          <div className="space-y-2 rounded-control bg-surface p-3 text-sm">
            <p className="font-medium">Explanation:</p>
            {q.explanation.split("\n\n").map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
