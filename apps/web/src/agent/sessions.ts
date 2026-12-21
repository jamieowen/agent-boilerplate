import {
  type BaseSessionService,
  InMemorySessionService,
  SqliteSessionService,
  getSessionServiceFromUri,
} from "@google/adk";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Picks one of ADK's own session services from SESSION_URI.
 * `sqlite://` uses ADK's SqliteSessionService (Node's built-in node:sqlite, no extra packages);
 * anything else goes to ADK's getSessionServiceFromUri (postgresql://, agentengine://, ...).
 */
export function createSessionService(uri = process.env.SESSION_URI ?? "memory://"): BaseSessionService {
  if (uri === "memory://") return new InMemorySessionService();
  if (uri.startsWith("sqlite://")) {
    const path = uri.slice("sqlite://".length);
    mkdirSync(dirname(path), { recursive: true });
    return new SqliteSessionService(path);
  }
  return getSessionServiceFromUri(uri);
}
