import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The sample mock is stateless. The server signs the list of question ids it
 * handed out, so a visitor cannot ask for the answers of any other question.
 */
const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const unb64 = (s: string) => Buffer.from(s, "base64url").toString("utf8");
// Key separation: the signing key is derived from the secret, never the secret itself.
const signingKey = (secret: string) => createHmac("sha256", secret).update("sample-mock-v1").digest();
const mac = (payload: string, secret: string) => createHmac("sha256", signingKey(secret)).update(payload).digest("base64url");

export const SAMPLE_TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

export function signSampleToken(ids: readonly string[], secret: string, nowMs: number): string {
  const payload = b64(JSON.stringify({ ids, exp: nowMs + SAMPLE_TOKEN_TTL_MS }));
  return `${payload}.${mac(payload, secret)}`;
}

/** The ids, or null if the token is forged, malformed or expired. */
export function verifySampleToken(token: unknown, secret: string, nowMs: number): string[] | null {
  if (typeof token !== "string" || token.length > 4000) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  const expected = Buffer.from(mac(payload, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { ids, exp } = JSON.parse(unb64(payload)) as { ids: unknown; exp: unknown };
    if (typeof exp !== "number" || exp < nowMs) return null;
    if (!Array.isArray(ids) || ids.length === 0 || ids.length > 50 || !ids.every((i) => typeof i === "string")) return null;
    return ids as string[];
  } catch {
    return null;
  }
}

export type SampleScore = { correct: number; wrong: number; skipped: number };

/** No negative marking in the sample: just how many were right. */
export function scoreSample(
  keys: Readonly<Record<string, string>>,
  chosen: Readonly<Record<string, string | undefined>>,
): SampleScore {
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  for (const [id, right] of Object.entries(keys)) {
    const pick = chosen[id];
    if (!pick) skipped++;
    else if (pick === right) correct++;
    else wrong++;
  }
  return { correct, wrong, skipped };
}
