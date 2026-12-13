import type { Role } from "./permissions";

export type AccessDecision =
  | { allow: true }
  | { allow: false; redirectTo: string };

const LOGIN = "/login";
const STUDENT_HOME = "/dashboard";
const ADMIN_HOME = "/admin";

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

/**
 * Route access rule used by the proxy (layer 1 of 3).
 * - /dashboard, /exam, /results, /api/exam: any signed-in user.
 * - /admin: admins only; signed-in non-admins go to /dashboard.
 * - everything else is public.
 * `role` is null for logged-out visitors.
 */
export function decideAccess(pathname: string, role: Role | null): AccessDecision {
  if (under(pathname, "/admin")) {
    if (role === null) return { allow: false, redirectTo: LOGIN };
    if (role !== "admin") return { allow: false, redirectTo: STUDENT_HOME };
    return { allow: true };
  }
  if (["/dashboard", "/exam", "/results", "/api/exam"].some((base) => under(pathname, base))) {
    return role === null ? { allow: false, redirectTo: LOGIN } : { allow: true };
  }
  return { allow: true };
}

/** Where to send a user right after login. */
export function homeFor(role: Role): string {
  return role === "admin" ? ADMIN_HOME : STUDENT_HOME;
}
