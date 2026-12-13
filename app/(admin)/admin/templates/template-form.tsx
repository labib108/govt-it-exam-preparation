import { saveTemplate, type ExamTemplate, type Subject } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";

export function TemplateForm({ subjects, template }: { subjects: Subject[]; template?: ExamTemplate }) {
  return (
    <ActionForm action={saveTemplate} submitLabel="Save template" className="flex max-w-2xl flex-col gap-4">
      {template && <input type="hidden" name="id" value={template.id} />}
      <Input id="name" name="name" label="Name" defaultValue={template?.name} required maxLength={120} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input id="duration_minutes" name="duration_minutes" type="number" label="Duration (minutes)" defaultValue={template?.duration_minutes ?? 60} min={1} max={600} required />
        <Input id="total_questions" name="total_questions" type="number" label="Total questions" defaultValue={template?.total_questions ?? 100} min={1} max={500} required />
        <Input id="negative_mark" name="negative_mark" type="number" label="Negative mark" defaultValue={template?.negative_mark ?? 0.25} min={0} max={5} step="0.01" required />
      </div>
      <Select id="required_plan" name="required_plan" label="Required plan" defaultValue={template?.required_plan ?? "free"}>
        <option value="free">Free</option>
        <option value="paid">Paid</option>
      </Select>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">Questions per subject (must add up to the total; leave blank to skip)</legend>
        {subjects.length === 0 && <p className="text-muted">Add subjects first.</p>}
        {subjects.map((s) => (
          <Input
            key={s.id}
            id={`mix_${s.id}`}
            name={`mix_${s.id}`}
            type="number"
            label={s.name}
            min={0}
            defaultValue={template?.subject_mix[s.id] ?? ""}
          />
        ))}
      </fieldset>
      <label className="flex min-h-11 items-center gap-2 text-base">
        <input type="checkbox" name="is_published" defaultChecked={template?.is_published ?? false} className="size-5 accent-primary" />
        Published (visible to students)
      </label>
    </ActionForm>
  );
}
