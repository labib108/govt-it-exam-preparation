import { NextResponse, type NextRequest } from "next/server";
import { decideAccess, isRole, type Role } from "@/modules/identity";
import { refreshSession } from "@/shared/supabase/session";

/**
 * Layer 1 of 3 (Next 16 name for middleware): refresh the session and
 * redirect visitors away from /dashboard and /admin. Server code and RLS
 * re-check everything; this only saves a round trip.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const { response, supabase, userId } = await refreshSession(request);

  let role: Role | null = null;
  if (userId) {
    const { data } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
    role = isRole(data?.role) ? data.role : null;
  }

  const decision = decideAccess(pathname, role);
  if (decision.allow) return response();

  const redirect = NextResponse.redirect(new URL(decision.redirectTo, request.url));
  // keep refreshed session cookies on the redirect
  response().cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
