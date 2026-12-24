import { artifacts, chatScope } from "@/artifacts";
import { isSafeSegment } from "@/artifacts/paths";

export const runtime = "nodejs";

/** One artifact with its live progress. */
export async function GET(_request: Request, { params }: { params: Promise<{ threadId: string; id: string }> }) {
  const { threadId, id } = await params;
  const snapshot = isSafeSegment(threadId) && isSafeSegment(id) ? await artifacts.get(chatScope(threadId), id) : undefined;
  if (!snapshot) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(snapshot, { headers: { "Cache-Control": "no-store" } });
}
