import { NoticeForm } from "../notice-form";

export const metadata = { title: "New notice" };

export default function NewNoticePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New notice</h1>
      <NoticeForm />
    </div>
  );
}
