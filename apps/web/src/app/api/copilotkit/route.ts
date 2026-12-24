import { ADKJSAgent } from "@ag-ui/adk-js";
import { Runner } from "@google/adk";
import { CopilotRuntime, createCopilotEndpointSingleRoute } from "@copilotkit/runtime/v2";
import { handle } from "hono/vercel";
import { rootAgent } from "@/agent/agent";
import { APP_NAME, USER_ID, artifactService, sessionService } from "@/agent/config";
import { AdkSessionRunner } from "@/agent/runner";

export const runtime = "nodejs";

const agent = new ADKJSAgent({
  // A full Runner, because the bridge's short form has no option for an artifact service.
  runner: new Runner({ appName: APP_NAME, agent: rootAgent, sessionService, artifactService }),
  userId: USER_ID,
});

const copilotRuntime = new CopilotRuntime({
  agents: { assistant: agent },
  // Restores threads from saved ADK sessions when they aren't in memory.
  runner: new AdkSessionRunner(),
  identifyUser: () => ({ id: USER_ID, name: "Local user" }),
});

const app = createCopilotEndpointSingleRoute({
  runtime: copilotRuntime,
  basePath: "/api/copilotkit",
});

export const GET = handle(app);
export const POST = handle(app);
