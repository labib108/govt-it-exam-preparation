import "server-only";
import { pickSampleQuestions, type SampleQuestion } from "@/modules/catalog";
import { serverEnv } from "@/shared/config/server-env";
import { signSampleToken } from "../domain/sample-token";

export const SAMPLE_SIZE = 10;

export type SampleMock = { token: string; questions: SampleQuestion[] };

/** Public (no login): random questions plus a signed token naming them. */
export async function loadSampleMock(): Promise<SampleMock> {
  const questions = await pickSampleQuestions(SAMPLE_SIZE);
  return {
    token: signSampleToken(questions.map((q) => q.id), serverEnv().SUPABASE_SERVICE_ROLE_KEY, Date.now()),
    questions,
  };
}
