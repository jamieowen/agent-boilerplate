import type { BaseSessionService } from "@google/adk";
import { createSessionService } from "./sessions";

export const APP_NAME = "agent_boilerplate";

// TODO: take this from server-side auth once there is any. Used by the agent, the
// runtime's identifyUser and the sessions API, so all three must agree.
export const USER_ID = "local-user";

const globalForAgent = globalThis as typeof globalThis & { __sessionService?: BaseSessionService };

/**
 * One ADK session service for the process, shared by the CopilotKit route and the
 * sessions API (an in-memory service would otherwise be split between route modules).
 */
export const sessionService = (globalForAgent.__sessionService ??= createSessionService());
