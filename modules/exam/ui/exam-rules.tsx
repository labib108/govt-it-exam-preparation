import { ClockIcon, ListChecksIcon, MinusCircleIcon, SaveIcon } from "lucide-react";

/** What the start-exam popup tells the student. */
export type ExamRulesInput = { questions: number; minutes: number; negativeMark: number };

/** The rules a student sees before entering the exam room. */
export function ExamRules({ rules }: { rules: ExamRulesInput }) {
  const items = [
    { icon: ListChecksIcon, label: "Questions", value: `${rules.questions} (all on one page, no Next button)` },
    { icon: ClockIcon, label: "Time", value: `${rules.minutes} minutes. The timer starts when you press OK.` },
    {
      icon: MinusCircleIcon,
      label: "Negative marking",
      value: rules.negativeMark > 0 ? `${rules.negativeMark} mark off for each wrong answer. Skipped questions cost nothing.` : "None",
    },
    { icon: SaveIcon, label: "Answers", value: "Saved as you choose. Leaving the page submits what you answered." },
  ];
  return (
    <ul className="flex flex-col gap-3 rounded-control border border-border bg-surface p-4 text-sm">
      {items.map(({ icon: Icon, label, value }) => (
        <li key={label} className="flex items-start gap-3">
          <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            <span className="font-semibold text-foreground">{label}: </span>
            <span className="text-muted-foreground">{value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** `confirm` prop for the start form: popup with the exam rules before the attempt begins. */
export const startConfirm = (rules: ExamRulesInput) => ({
  title: "You are about to enter the exam room",
  description: "Read the rules below. The exam starts as soon as you press OK.",
  confirmLabel: "OK, start exam",
  cancelLabel: "Not yet",
  content: <ExamRules rules={rules} />,
});
