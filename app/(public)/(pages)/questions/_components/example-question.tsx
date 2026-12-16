"use client";

import { useState } from "react";
import { Card, CardContent } from "@/shared/ui/card";

export type Example = { topic: string; text: string; options: readonly string[]; answer: number; explanation: string };

/** Static example: pick an option to see the right answer and explanation, styled like the review screen. */
export function ExampleQuestion({ index, q }: { index: number; q: Example }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const done = chosen !== null;
  return (
    <Card>
      <CardContent className="space-y-3 pt-4">
        <p className="inline-block rounded-control bg-surface px-2 py-0.5 text-xs font-medium text-primary">{q.topic}</p>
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
          <div className="space-y-3 rounded-control bg-surface p-4 text-sm leading-relaxed">
            <p className="text-base font-semibold text-primary">Explanation</p>
            {q.explanation.split("\n\n").map((para, k) => (
              <p
                key={para}
                className={`border-l-4 pl-3 ${k === 0 ? "border-success bg-success-bg py-2" : "border-border text-muted-foreground"}`}
              >
                {k === 0 ? <span className="mr-1 font-semibold text-success">Why it is right:</span> : <span className="mr-1 font-semibold text-danger">Why not the others:</span>}
                <Rich text={k === 0 ? para : para.replace(/^Why not the others:\s*/, "")} />
              </p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Renders **bold** spans as highlighted text. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-primary">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
