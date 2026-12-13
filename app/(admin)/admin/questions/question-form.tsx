import { LABELS, saveQuestion, type QuestionDetail, type Subject, type Topic } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { Textarea } from "@/shared/ui/textarea";

export function QuestionForm({
  subjects,
  topics,
  question,
}: {
  subjects: Subject[];
  topics: Topic[];
  question?: QuestionDetail;
}) {
  const correct = question?.options.find((o) => o.is_correct)?.label;
  return (
    <ActionForm action={saveQuestion} submitLabel="Save question" className="flex max-w-2xl flex-col gap-4">
      {question && <input type="hidden" name="id" value={question.id} />}
      <Select id="topic_id" name="topic_id" label="Topic" defaultValue={question?.topic_id ?? ""} required>
        <option value="" disabled>
          Choose a topic
        </option>
        {subjects.map((s) => (
          <optgroup key={s.id} label={s.name}>
            {topics
              .filter((t) => t.subject_id === s.id)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </optgroup>
        ))}
      </Select>
      <Textarea id="text" name="text" label="Question" defaultValue={question?.text} required maxLength={2000} />
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">Options (select the correct one)</legend>
        {LABELS.map((label) => (
          <div key={label} className="flex items-end gap-3">
            <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
              <input
                type="radio"
                name="correct"
                value={label}
                defaultChecked={correct === label}
                required
                aria-label={`Option ${label} is correct`}
                className="size-5 accent-primary"
              />
              {label}
            </label>
            <div className="flex-1">
              <Input
                id={`option_${label}`}
                name={`option_${label}`}
                label={`Option ${label}`}
                defaultValue={question?.options.find((o) => o.label === label)?.text}
                required
                maxLength={1000}
              />
            </div>
          </div>
        ))}
      </fieldset>
      <Textarea id="explanation" name="explanation" label="Explanation" defaultValue={question?.explanation} maxLength={4000} />
      <Select id="difficulty" name="difficulty" label="Difficulty" defaultValue={String(question?.difficulty ?? 2)}>
        <option value="1">Easy</option>
        <option value="2">Medium</option>
        <option value="3">Hard</option>
      </Select>
      <Input id="source" name="source" label="Source (optional)" defaultValue={question?.source ?? ""} maxLength={200} />
      <Input id="exam_tag" name="exam_tag" label="Exam tag (optional)" defaultValue={question?.exam_tag ?? ""} maxLength={100} />
      <label className="flex min-h-11 items-center gap-2 text-base">
        <input type="checkbox" name="is_active" defaultChecked={question?.is_active ?? true} className="size-5 accent-primary" />
        Active (can appear in exams)
      </label>
    </ActionForm>
  );
}
