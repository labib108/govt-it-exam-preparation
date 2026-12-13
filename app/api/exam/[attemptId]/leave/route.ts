import { leaveAttempt } from "@/modules/exam";

// Called by the exam page (fetch or sendBeacon) when the student leaves it.
export async function POST(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  let raw: unknown = {};
  try {
    raw = JSON.parse(await request.text());
  } catch {
    /* an empty or bad body means nothing pending */
  }
  const result = await leaveAttempt(attemptId, raw);
  return Response.json(result);
}
