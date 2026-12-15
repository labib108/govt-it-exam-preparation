"use client";

import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/utils/cn";
import { paletteState, type PaletteState } from "../domain/palette";

const STATE_CLASS: Record<PaletteState, string> = {
  unanswered: "border-border bg-background text-text hover:bg-surface hover:text-text",
  answered: "border-primary bg-primary-light text-primary hover:bg-primary-light hover:text-primary",
  flagged: "border-warning bg-warning-bg text-warning hover:bg-warning-bg hover:text-warning",
  current: "border-primary bg-primary text-background hover:bg-primary hover:text-background",
};
const STATE_WORD: Record<PaletteState, string> = {
  unanswered: "not answered",
  answered: "answered",
  flagged: "flagged",
  current: "current",
};

/** Numbered grid to jump between questions, with answered/flagged counts and the submit button. */
export function QuestionPalette({
  questionIds,
  current,
  answered,
  flagged,
  submitting,
  onSelect,
  onSubmit,
}: {
  questionIds: string[];
  current: number;
  answered: Set<string>;
  flagged: Set<string>;
  submitting: boolean;
  onSelect: (index: number) => void;
  onSubmit: () => void;
}) {
  const answeredCount = questionIds.filter((id) => answered.has(id)).length;
  const flaggedCount = questionIds.filter((id) => flagged.has(id)).length;
  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-5 gap-2" data-testid="palette">
        {questionIds.map((id, i) => {
          const state = paletteState({ isCurrent: i === current, flagged: flagged.has(id), answered: answered.has(id) });
          return (
            <li key={id}>
              <Button
                variant="outline"
                onClick={() => onSelect(i)}
                aria-label={`Question ${i + 1}, ${STATE_WORD[state]}`}
                aria-current={i === current ? "true" : undefined}
                data-state={state}
                className={cn("h-11 w-full px-0", STATE_CLASS[state])}
              >
                {i + 1}
                {flagged.has(id) && (
                  <span aria-hidden="true" className="text-xs">
                    F
                  </span>
                )}
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted">F marks a flagged question. Blue is answered, solid blue is the current one.</p>
      <p className="text-sm text-muted">
        Answered {answeredCount} of {questionIds.length}. Flagged {flaggedCount}.
      </p>
      <Button className="w-full" onClick={onSubmit} disabled={submitting}>
        Submit exam
      </Button>
    </div>
  );
}
