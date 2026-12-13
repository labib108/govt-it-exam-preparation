/**
 * Same-origin check for requests that change state with cookie auth (the
 * leave route). Browsers send `Origin` on every POST; a request from another
 * site carries that site's origin and is refused. A request with no `Origin`
 * (not a browser form or fetch) is refused too.
 */
export function isSameOrigin(origin: string | null, host: string | null): boolean {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
