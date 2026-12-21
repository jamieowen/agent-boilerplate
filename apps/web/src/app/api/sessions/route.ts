import { TITLE_KEY } from "@/agent/agent";
import { APP_NAME, USER_ID, sessionService } from "@/agent/config";

export const runtime = "nodejs";

export interface SessionSummary {
  id: string;
  title: string;
  updatedAt: number;
}

/** Lists the user's saved chats, newest first, from ADK's session service. */
export async function GET() {
  const { sessions } = await sessionService.listSessions({ appName: APP_NAME, userId: USER_ID, order: "desc" });
  const summaries: SessionSummary[] = sessions
    .map((s) => ({
      id: s.id,
      title: typeof s.state?.[TITLE_KEY] === "string" ? (s.state[TITLE_KEY] as string) : "Untitled chat",
      updatedAt: s.lastUpdateTime,
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  return Response.json({ sessions: summaries });
}
