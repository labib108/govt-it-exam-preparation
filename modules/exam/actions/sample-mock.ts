"use server";

import { getSampleKeys } from "@/modules/catalog";
import { serverEnv } from "@/shared/config/server-env";
import { scoreSample, verifySampleToken, type SampleScore } from "../domain/sample-token";

export type SampleReview = {
  questionId: string;
  correctOptionId: string;
  chosenOptionId: string | null;
  explanation: string;
};
export type SampleState = { error?: string; score?: SampleScore; review?: SampleReview[] };

/**
 * Marks a sample mock on the server. Only the questions named in the signed
 * token are marked, so this cannot be used to look up other answers.
 */
export async function submitSampleMock(_prev: SampleState, formData: FormData): Promise<SampleState> {
  const ids = verifySampleToken(formData.get("token"), serverEnv().SUPABASE_SERVICE_ROLE_KEY, Date.now());
  if (!ids) return { error: "This sample has expired. Please load a new one." };

  const keys = await getSampleKeys(ids);
  const chosen: Record<string, string | undefined> = {};
  for (const id of ids) {
    const v = formData.get(`q_${id}`);
    chosen[id] = typeof v === "string" && v !== "" ? v : undefined;
  }
  const correctIds = Object.fromEntries(Object.entries(keys).map(([id, k]) => [id, k.correctOptionId]));
  return {
    score: scoreSample(correctIds, chosen),
    review: Object.entries(keys).map(([questionId, k]) => ({
      questionId,
      correctOptionId: k.correctOptionId,
      chosenOptionId: chosen[questionId] ?? null,
      explanation: k.explanation,
    })),
  };
}
