"use client";

import { Label } from "@/shared/ui/label";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/radio-group";
import { cn } from "@/shared/utils/cn";

type Option = { id: string; label: string; text: string };

/** The answer choices of one question. Each row is a full-width 44px target; the chosen row is tinted. */
export function AnswerOptions({
  questionId,
  options,
  value,
  onChange,
}: {
  questionId: string;
  options: Option[];
  value: string | undefined;
  onChange: (optionId: string) => void;
}) {
  return (
    <RadioGroup value={value ?? ""} onValueChange={onChange} aria-label="Choose one answer" className="gap-2">
      {options.map((o) => {
        const id = `opt-${questionId}-${o.id}`;
        return (
          <Label
            key={o.id}
            htmlFor={id}
            className={cn(
              "min-h-11 cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-base font-normal",
              value === o.id ? "border-primary bg-primary-light" : "border-border bg-background hover:bg-surface",
            )}
          >
            <RadioGroupItem id={id} value={o.id} className="mt-1" aria-label={`${o.label}. ${o.text}`} />
            <span>
              <span className="font-medium">{o.label}.</span> {o.text}
            </span>
          </Label>
        );
      })}
    </RadioGroup>
  );
}
