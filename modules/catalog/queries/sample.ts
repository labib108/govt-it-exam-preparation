import "server-only";
import { createAdminSupabase } from "@/shared/supabase/admin";

export type SampleQuestion = {
  id: string;
  text: string;
  options: { id: string; label: string; text: string }[];
};

export type SampleKey = { correctOptionId: string; explanation: string };

const PAGE = 1000;
const MAX_POOL = 20_000;

/** Partial Fisher-Yates: `count` random items of `items`. */
function pickRandom<T>(items: T[], count: number): T[] {
  const pool = [...items];
  const n = Math.min(count, pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

/**
 * Random active questions for the public sample mock. Logged-out visitors,
 * so this uses the service role. Options carry no `is_correct`.
 */
export async function pickSampleQuestions(count: number): Promise<SampleQuestion[]> {
  const svc = createAdminSupabase();
  const ids: string[] = [];
  for (let from = 0; ids.length < MAX_POOL; from += PAGE) {
    const { data, error } = await svc
      .from("questions")
      .select("id")
      .eq("is_active", true)
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error("Could not load questions.");
    ids.push(...data.map((q) => q.id));
    if (data.length < PAGE) break;
  }
  const chosen = pickRandom(ids, count);
  if (chosen.length === 0) return [];

  const { data, error } = await svc
    .from("questions")
    .select("id, text, options(id, label, text)")
    .in("id", chosen);
  if (error) throw new Error("Could not load questions.");
  const byId = new Map(
    (data as unknown as SampleQuestion[]).map((q) => [q.id, { ...q, options: [...q.options].sort((a, b) => a.label.localeCompare(b.label)) }]),
  );
  return chosen.map((id) => byId.get(id)).filter((q): q is SampleQuestion => !!q && q.options.length === 4);
}

/**
 * Correct option and explanation for sample questions. Only call this with ids
 * the server itself handed out (the signed sample token); never with raw
 * client input.
 */
export async function getSampleKeys(ids: string[]): Promise<Record<string, SampleKey>> {
  if (ids.length === 0) return {};
  const { data, error } = await createAdminSupabase()
    .from("questions")
    .select("id, explanation, options(id, is_correct)")
    .in("id", ids);
  if (error) throw new Error("Could not load answers.");
  const keys: Record<string, SampleKey> = {};
  for (const q of data as unknown as { id: string; explanation: string; options: { id: string; is_correct: boolean }[] }[]) {
    const correct = q.options.find((o) => o.is_correct);
    if (correct) keys[q.id] = { correctOptionId: correct.id, explanation: q.explanation };
  }
  return keys;
}
