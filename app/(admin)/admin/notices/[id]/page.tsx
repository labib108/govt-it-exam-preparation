import { notFound } from "next/navigation";
import { z } from "zod";
import { deleteNotice, getNotice } from "@/modules/catalog";
import { ActionForm } from "@/shared/ui/action-form";
import { NoticeForm } from "../notice-form";

export const metadata = { title: "Edit notice" };

export default async function EditNoticePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const notice = await getNotice(id);
  if (!notice) notFound();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Edit notice</h1>
      <NoticeForm notice={notice} />
      <ActionForm action={deleteNotice} submitLabel="Delete notice" variant="secondary" className="max-w-2xl">
        <input type="hidden" name="id" value={notice.id} />
      </ActionForm>
    </div>
  );
}
