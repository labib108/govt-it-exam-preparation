import { connection } from "next/server";
import { withoutQuestionBank } from "@/modules/catalog";
import { listExams } from "../queries/attempts";
import { Badge } from "@/shared/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { TopicPicker } from "./topic-picker";

/** Student page for topic-wise exams: rules at a glance, then pick a topic and start. */
export async function TopicExamList() {
  await connection();
  const { templates, options } = await listExams();
  const exams = templates.filter((t) => t.kind === "topic_wise");
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Topic wise exams" description="Choose one topic and practise only its questions." />
      {exams.length === 0 ? (
        <EmptyState title="No topic wise exams yet" description="New exams will appear here." />
      ) : (
        exams.map((t) => (
          <Card key={t.id}>
            <CardHeader>
              <CardTitle as="h2">{t.name}</CardTitle>
              <CardDescription>
                Pick a topic below, then start.
              </CardDescription>
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant="secondary">{t.total_questions} {t.total_questions === 1 ? "question" : "questions"}</Badge>
                <Badge variant="secondary">{t.duration_minutes} minutes</Badge>
                <Badge variant="secondary">{t.negative_mark} negative mark</Badge>
                {t.required_plan === "paid" && <Badge variant="info">Paid plan</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <TopicPicker templateId={t.id} options={withoutQuestionBank(options)} rules={{ questions: t.total_questions, minutes: t.duration_minutes, negativeMark: t.negative_mark }} />
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
