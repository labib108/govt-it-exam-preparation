import {
  createSubject,
  createTopic,
  deleteSubject,
  deleteTopic,
  listSubjects,
  listTopics,
  updateSubject,
  updateTopic,
} from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Card } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";

export const metadata = { title: "Subjects and topics" };

export default async function SubjectsPage() {
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Subjects and topics</h1>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">Add subject</h2>
        <ActionForm action={createSubject} submitLabel="Add subject" className="flex flex-col gap-3">
          <Input id="new-subject-name" name="name" label="Name" required />
          <Input id="new-subject-order" name="sort_order" type="number" label="Sort order" defaultValue={0} min={0} />
        </ActionForm>
      </Card>

      {subjects.length === 0 && <p className="text-muted">No subjects yet.</p>}

      {subjects.map((s) => (
        <Card key={s.id} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{s.name}</h2>
          <ActionForm action={updateSubject} submitLabel="Save subject" variant="secondary" className="flex flex-col gap-3">
            <input type="hidden" name="id" value={s.id} />
            <Input id={`s-${s.id}-name`} name="name" label="Subject name" defaultValue={s.name} required />
            <Input id={`s-${s.id}-order`} name="sort_order" type="number" label="Sort order" defaultValue={s.sort_order} min={0} />
          </ActionForm>
          <ActionForm action={deleteSubject} submitLabel={`Delete ${s.name}`} variant="secondary">
            <input type="hidden" name="id" value={s.id} />
          </ActionForm>

          <h3 className="font-medium">Topics</h3>
          <ul className="flex flex-col gap-3">
            {topics
              .filter((t) => t.subject_id === s.id)
              .map((t) => (
                <li key={t.id} className="flex flex-col gap-2 rounded-control border border-border p-3">
                  <ActionForm action={updateTopic} submitLabel="Save topic" variant="secondary" className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={t.id} />
                    <Input id={`t-${t.id}`} name="name" label="Topic name" defaultValue={t.name} required />
                  </ActionForm>
                  <ActionForm action={deleteTopic} submitLabel={`Delete ${t.name}`} variant="secondary">
                    <input type="hidden" name="id" value={t.id} />
                  </ActionForm>
                </li>
              ))}
          </ul>
          <ActionForm action={createTopic} submitLabel="Add topic" className="flex flex-col gap-2">
            <input type="hidden" name="subject_id" value={s.id} />
            <Input id={`new-topic-${s.id}`} name="name" label={`New topic in ${s.name}`} required />
          </ActionForm>
        </Card>
      ))}
    </div>
  );
}
