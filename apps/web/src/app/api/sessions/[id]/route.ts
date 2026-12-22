import { APP_NAME, USER_ID, sessionService } from "@/agent/config";

export const runtime = "nodejs";

/** Deletes one saved chat. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await sessionService.deleteSession({ appName: APP_NAME, userId: USER_ID, sessionId: id });
  return new Response(null, { status: 204 });
}
