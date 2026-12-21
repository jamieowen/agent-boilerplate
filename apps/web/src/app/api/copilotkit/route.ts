import { ADKJSAgent } from "@ag-ui/adk-js";
import {
  CopilotRuntime,
  InMemoryAgentRunner,
  createCopilotEndpointSingleRoute,
} from "@copilotkit/runtime/v2";
import { handle } from "hono/vercel";
import { rootAgent } from "@/agent/agent";
import { createSessionService } from "@/agent/sessions";

export const runtime = "nodejs";

const agent = new ADKJSAgent({
  appName: "agent_boilerplate",
  sessionService: createSessionService(),
  agent: rootAgent,
  // TODO: take this from server-side auth once there is any.
  userId: "local-user",
});

const copilotRuntime = new CopilotRuntime({
  agents: { assistant: agent },
  runner: new InMemoryAgentRunner(),
  // Single local user until auth exists; keep in step with ADKJSAgent's userId.
  identifyUser: () => ({ id: "local-user", name: "Local user" }),
});

const app = createCopilotEndpointSingleRoute({
  runtime: copilotRuntime,
  basePath: "/api/copilotkit",
});

export const GET = handle(app);
export const POST = handle(app);
