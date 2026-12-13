import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publicEnv } from "@/shared/config/env";

/**
 * Refreshes the Supabase session cookies for a request (used by proxy.ts).
 * Returns the response to continue with and the verified user id, if any.
 */
export async function refreshSession(request: NextRequest) {
  const env = publicEnv();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getUser() verifies the token with the auth server (not just the cookie).
  const { data } = await supabase.auth.getUser();
  return { response: () => response, supabase, userId: data.user?.id ?? null };
}
