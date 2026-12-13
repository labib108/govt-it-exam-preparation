import Link from "next/link";
import { listTemplates } from "@/modules/catalog";
import { buttonClass } from "@/shared/ui/button";

export const metadata = { title: "Exam templates" };

export default async function TemplatesPage() {
  const templates = await listTemplates();
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Exam templates</h1>
        <Link href="/admin/templates/new" className={buttonClass("primary")}>
          Add template
        </Link>
      </div>
      {templates.length === 0 ? (
        <p className="text-muted">No exam templates yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
          {templates.map((t) => (
            <li key={t.id}>
              <Link href={`/admin/templates/${t.id}`} className="flex flex-col gap-1 px-4 py-3 hover:bg-surface">
                <span className="text-base text-text">{t.name}</span>
                <span className="text-sm text-muted">
                  {t.total_questions} questions · {t.duration_minutes} min · {t.required_plan} ·{" "}
                  {t.is_published ? "Published" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
