import { APP_NAME, USER_ID, sessionService } from "@/agent/config";
import { artifacts, chatScope } from "@/artifacts";
import { isSafeSegment } from "@/artifacts/paths";

export const runtime = "nodejs";

/** Deletes one saved chat and everything it made. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSafeSegment(id)) return Response.json({ error: "Not found" }, { status: 404 });
  await artifacts.removeAll(chatScope(id));
  await sessionService.deleteSession({ appName: APP_NAME, userId: USER_ID, sessionId: id });
  return new Response(null, { status: 204 });
}
