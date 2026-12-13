import { saveNotice, type Notice } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";

export function NoticeForm({ notice }: { notice?: Notice }) {
  return (
    <ActionForm action={saveNotice} submitLabel="Save notice" className="flex max-w-2xl flex-col gap-4">
      {notice && <input type="hidden" name="id" value={notice.id} />}
      <Input id="title" name="title" label="Title" defaultValue={notice?.title} required maxLength={200} />
      <Input
        id="slug"
        name="slug"
        label="Web address (optional, lower case letters, numbers and hyphens)"
        defaultValue={notice?.slug}
        maxLength={100}
      />
      <Textarea id="body" name="body" label="Text (plain text, shown as written)" defaultValue={notice?.body} required rows={10} maxLength={20000} />
      <label className="flex min-h-11 items-center gap-2 text-base">
        <input type="checkbox" name="is_published" defaultChecked={notice?.is_published ?? false} className="size-5 accent-primary" />
        Published (visible to everyone)
      </label>
    </ActionForm>
  );
}
