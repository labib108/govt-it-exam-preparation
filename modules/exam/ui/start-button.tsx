"use client";

import { ActionForm } from "@/shared/ui/action-form";
import { startExam } from "../actions/start-attempt";

export function StartButton({ templateId, resume }: { templateId: string; resume: boolean }) {
  return (
    <ActionForm action={startExam} submitLabel={resume ? "Resume exam" : "Start exam"} className="space-y-3">
      <input type="hidden" name="template_id" value={templateId} />
    </ActionForm>
  );
}
