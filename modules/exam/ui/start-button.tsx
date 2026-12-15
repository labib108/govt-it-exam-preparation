"use client";

import type { StartOptions } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Label } from "@/shared/ui/label";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/shared/ui/native-select";
import { startExam } from "../actions/start-attempt";
import { startConfirm, type ExamRulesInput } from "./exam-rules";

/**
 * Start or resume button. Topic-wise exams ask for a topic and subject-wise
 * (random) exams ask for a subject; a resumed attempt already has its questions.
 */
export function StartButton({
  templateId,
  kind,
  resume,
  options,
  rules,
}: {
  templateId: string;
  kind: string;
  resume: boolean;
  options: StartOptions;
  rules: ExamRulesInput;
}) {
  const needsTopic = !resume && kind === "topic_wise";
  const needsSubject = !resume && kind === "subject_random";
  const fieldId = `choice-${templateId}`;
  return (
    <ActionForm action={startExam} submitLabel={resume ? "Resume exam" : "Start exam"} className="space-y-3" confirm={resume ? undefined : startConfirm(rules)}>
      <input type="hidden" name="template_id" value={templateId} />
      {needsTopic && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId}>Topic</Label>
          <NativeSelect id={fieldId} name="topic_id" required defaultValue="" className="w-full">
            <NativeSelectOption value="" disabled>
              Choose a topic…
            </NativeSelectOption>
            {options.subjects.map((s) => (
              <NativeSelectOptGroup key={s.id} label={s.name}>
                {options.topics
                  .filter((t) => t.subject_id === s.id)
                  .map((t) => (
                    <NativeSelectOption key={t.id} value={t.id}>
                      {t.name} ({t.questions})
                    </NativeSelectOption>
                  ))}
              </NativeSelectOptGroup>
            ))}
          </NativeSelect>
        </div>
      )}
      {needsSubject && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={fieldId}>Subject</Label>
          <NativeSelect id={fieldId} name="subject_id" required defaultValue="" className="w-full">
            <NativeSelectOption value="" disabled>
              Choose a subject…
            </NativeSelectOption>
            {options.subjects.map((s) => (
              <NativeSelectOption key={s.id} value={s.id}>
                {s.name} ({s.questions})
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      )}
    </ActionForm>
  );
}
