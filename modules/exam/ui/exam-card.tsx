import type { StartOptions } from "@/modules/catalog";
import type { ExamListing } from "../queries/attempts";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { StartButton } from "./start-button";

type Template = ExamListing["templates"][number];

/** A published mock exam: its rules at a glance and the start or resume button. */
export function ExamCard({ template, resume, options }: { template: Template; resume: boolean; options: StartOptions }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h3">{template.name}</CardTitle>
        <div className="flex flex-wrap gap-2 pt-1">
          <Badge variant="secondary">{template.total_questions} {template.total_questions === 1 ? "question" : "questions"}</Badge>
          <Badge variant="secondary">{template.duration_minutes} minutes</Badge>
          <Badge variant="secondary">{template.negative_mark} negative mark</Badge>
          {template.required_plan === "paid" && <Badge variant="info">Paid plan</Badge>}
        </div>
      </CardHeader>
      <CardContent>
        <StartButton templateId={template.id} kind={template.kind} resume={resume} options={options} rules={{ questions: template.total_questions, minutes: template.duration_minutes, negativeMark: template.negative_mark }} />
      </CardContent>
    </Card>
  );
}
