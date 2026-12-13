import Link from "next/link";
import { listQuestions, listSubjects, listTopics } from "@/modules/catalog";
import { buttonClass } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";

export const metadata = { title: "Questions" };

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;
  const [list, subjects, topics] = await Promise.all([
    listQuestions({ topicId: sp.topic || undefined, search: sp.q || undefined, page }),
    listSubjects(),
    listTopics(),
  ]);
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const link = (p: number) => {
    const params = new URLSearchParams();
    if (sp.topic) params.set("topic", sp.topic);
    if (sp.q) params.set("q", sp.q);
    params.set("page", String(p));
    return `/admin/questions?${params}`;
  };
  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Questions</h1>
        <div className="flex gap-2">
          <Link href="/admin/questions/import" className={buttonClass("secondary")}>
            Import CSV
          </Link>
          <Link href="/admin/questions/new" className={buttonClass("primary")}>
            Add question
          </Link>
        </div>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <Select id="topic" name="topic" label="Topic" defaultValue={sp.topic ?? ""}>
          <option value="">All topics</option>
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
        <Input id="q" name="q" label="Search" defaultValue={sp.q ?? ""} />
        <button type="submit" className={buttonClass("secondary")}>
          Filter
        </button>
      </form>

      {list.rows.length === 0 ? (
        <p className="text-muted">No questions found.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-control border border-border">
          {list.rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/questions/${r.id}`} className="flex flex-col gap-1 px-4 py-3 hover:bg-surface">
                <span className="text-base text-text">{r.text}</span>
                <span className="text-sm text-muted">
                  {r.subject_name} · {r.topic_name}
                  {r.is_active ? "" : " · Inactive"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <nav aria-label="Pages" className="flex items-center gap-3 text-sm">
        {list.page > 1 && <Link href={link(list.page - 1)} className="text-primary underline">Previous</Link>}
        <span className="text-muted">
          Page {list.page} of {pages} · {list.total} questions
        </span>
        {list.page < pages && <Link href={link(list.page + 1)} className="text-primary underline">Next</Link>}
      </nav>
    </div>
  );
}
