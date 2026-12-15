import "server-only";
import { getUserNames } from "@/modules/identity";
import { applyListParams, type ListParams } from "@/shared/utils/list-params";
import { listImports } from "./imports";
import { listNotices } from "./notices";
import { countQuestionsByTopic, listSubjects, listTopics } from "./subjects";
import { listTemplates } from "./templates";

/** Adds `created_by_name` so tables can show who made each row. */
async function withAuthors<T extends { created_by: string | null }>(rows: T[]) {
  const names = await getUserNames(rows.map((r) => r.created_by));
  return rows.map((r) => ({ ...r, created_by_name: r.created_by ? (names.get(r.created_by) ?? null) : null }));
}

/** URL options and paged queries for the admin list pages (one place, so routes stay thin). */
export const SUBJECT_LIST = { sorts: ["name", "sort_order", "topics", "created_at", "updated_at"], defaultSort: "sort_order" } as const;
export const TOPIC_LIST = { sorts: ["name", "subject", "questions", "created_at", "updated_at"], defaultSort: "name", filters: ["subject"] } as const;
export const TEMPLATE_LIST = {
  sorts: ["name", "total_questions", "duration_minutes", "required_plan", "created_at", "updated_at"],
  defaultSort: "name",
  filters: ["plan", "status"],
} as const;
export const NOTICE_LIST = { sorts: ["title", "created_at", "updated_at", "status"], defaultSort: "created_at", defaultDir: "desc", filters: ["status"] } as const;
export const IMPORT_LIST = {
  sorts: ["file_name", "created_at", "updated_at", "imported_count", "status"],
  defaultSort: "created_at",
  defaultDir: "desc",
  filters: ["status"],
} as const;

export async function pageSubjects(params: ListParams) {
  const [subjects, topics] = await Promise.all([listSubjects(), listTopics()]);
  const all = (await withAuthors(subjects)).map((s) => ({ ...s, topics: topics.filter((t) => t.subject_id === s.id).length }));
  return applyListParams(all, params, {
    search: (r) => r.name,
    sorts: {
      name: (r) => r.name,
      sort_order: (r) => r.sort_order,
      topics: (r) => r.topics,
      created_at: (r) => r.created_at,
      updated_at: (r) => r.updated_at,
    },
  });
}

export async function pageTopics(params: ListParams) {
  const [subjects, topics, counts] = await Promise.all([listSubjects(), listTopics(), countQuestionsByTopic()]);
  const names = new Map(subjects.map((s) => [s.id, s.name]));
  const all = (await withAuthors(topics)).map((t) => ({ ...t, subject: names.get(t.subject_id) ?? "", questions: counts.get(t.id) ?? 0 }));
  return applyListParams(all, params, {
    search: (r) => `${r.name} ${r.subject}`,
    filters: { subject: (r, v) => r.subject_id === v },
    sorts: { name: (r) => r.name, subject: (r) => r.subject, questions: (r) => r.questions, created_at: (r) => r.created_at, updated_at: (r) => r.updated_at },
  });
}

export async function pageTemplates(params: ListParams) {
  return applyListParams(await withAuthors(await listTemplates()), params, {
    search: (r) => r.name,
    filters: { plan: (r, v) => r.required_plan === v, status: (r, v) => (v === "published") === r.is_published },
    sorts: {
      name: (r) => r.name,
      total_questions: (r) => r.total_questions,
      duration_minutes: (r) => r.duration_minutes,
      required_plan: (r) => r.required_plan,
      created_at: (r) => r.created_at,
      updated_at: (r) => r.updated_at,
    },
  });
}

export async function pageNotices(params: ListParams) {
  return applyListParams(await withAuthors(await listNotices()), params, {
    search: (r) => `${r.title} ${r.slug}`,
    filters: { status: (r, v) => (v === "published") === r.is_published },
    sorts: {
      title: (r) => r.title,
      created_at: (r) => r.created_at,
      updated_at: (r) => r.updated_at,
      status: (r) => Number(r.is_published),
    },
  });
}

export async function pageImports(params: ListParams) {
  return applyListParams(await withAuthors(await listImports()), params, {
    search: (r) => r.file_name,
    filters: { status: (r, v) => r.status === v },
    sorts: {
      file_name: (r) => r.file_name,
      created_at: (r) => r.created_at,
      updated_at: (r) => r.updated_at,
      imported_count: (r) => r.imported_count,
      status: (r) => r.status,
    },
  });
}
