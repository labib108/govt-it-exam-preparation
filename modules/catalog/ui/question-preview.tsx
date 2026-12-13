import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { OPTION_LABELS } from "./options-editor";

const DIFFICULTY = { "1": "Easy", "2": "Medium", "3": "Hard" } as const;

export type PreviewValues = {
  text?: string;
  correct?: string;
  difficulty?: string;
  explanation?: string;
  [option: `option_${string}`]: string | undefined;
};

/** How a student will see the question. Updates as the admin types. */
export function QuestionPreview({ values }: { values: PreviewValues }) {
  return (
    <Card aria-label="Live preview">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Preview
          <Badge variant="outline">{DIFFICULTY[(values.difficulty ?? "2") as keyof typeof DIFFICULTY] ?? "Medium"}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="whitespace-pre-wrap text-base text-foreground">{values.text || "Question text appears here."}</p>
        <ol className="flex flex-col gap-2">
          {OPTION_LABELS.map((label) => {
            const correct = values.correct === label;
            return (
              <li
                key={label}
                className="flex items-start justify-between gap-2 rounded-md border border-border px-3 py-2 data-[correct=true]:border-success data-[correct=true]:bg-success-bg"
                data-correct={correct}
              >
                <span>
                  <span className="mr-2 font-medium">{label}.</span>
                  {values[`option_${label}`] || <span className="text-muted-foreground">Option {label}</span>}
                </span>
                {correct && <Badge variant="success">Correct</Badge>}
              </li>
            );
          })}
        </ol>
        {values.explanation && <p className="text-sm text-muted-foreground">{values.explanation}</p>}
      </CardContent>
    </Card>
  );
}
