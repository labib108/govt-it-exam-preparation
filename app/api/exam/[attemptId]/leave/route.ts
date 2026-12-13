import { isSameOrigin, leaveAttempt } from "@/modules/exam";

// Called by the exam page (fetch or sendBeacon) when the student leaves it.
export async function POST(request: Request, { params }: { params: Promise<{ attemptId: string }> }) {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("host"))) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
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
