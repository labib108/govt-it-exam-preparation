import "server-only";
import { applyListParams, type ListParams } from "@/shared/utils/list-params";
import { listUsers } from "./list-users";

export const USER_LIST = { sorts: ["name", "role", "plan", "created_at", "updated_at"], defaultSort: "created_at", defaultDir: "desc", filters: ["role", "plan"] } as const;

/** Admin only (through listUsers). One page of the users list. */
export async function pageUsers(params: ListParams) {
  return applyListParams(await listUsers(), params, {
    search: (r) => r.name,
    filters: { role: (r, v) => r.role === v, plan: (r, v) => r.plan === v },
    sorts: { name: (r) => r.name, role: (r) => r.role, plan: (r) => r.plan, created_at: (r) => r.created_at, updated_at: (r) => r.updated_at },
  });
}

/** Admin only. One user, or null. */
export async function getUserRow(id: string) {
  return (await listUsers()).find((u) => u.id === id) ?? null;
}
