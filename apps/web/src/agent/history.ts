import type { Event, Session } from "@google/adk";
import type { Message, ToolCall } from "@ag-ui/core";

// Keys and invocation prefixes written by @ag-ui/adk-js (see its README).
const MESSAGE_ID_KEY = "_ag_ui_message_id";
const BRIDGE_STATE_PREFIX = "_ag_ui_";
const BOOKKEEPING_INVOCATIONS = ["ag-ui-run-", "ag-ui-resume-reply-"];
const SCOPED_STATE_PREFIXES = ["app:", "user:", "temp:"];

/** The bridge wraps a non-object tool result as `{ result }`; undo that. */
function toolResultContent(response: unknown): string {
  if (response && typeof response === "object" && !Array.isArray(response)) {
    const keys = Object.keys(response);
    if (keys.length === 1 && keys[0] === "result") {
      const result = (response as { result: unknown }).result;
      return typeof result === "string" ? result : JSON.stringify(result);
    }
  }
  return typeof response === "string" ? response : JSON.stringify(response ?? {});
}

/**
 * Rebuilds the AG-UI messages of a saved ADK session, so the chat can show it again.
 *
 * It is the reverse of what @ag-ui/adk-js does live, and reuses the message IDs the
 * bridge already knows, so the next turn on a restored thread doesn't replay history:
 * - messages that came from the browser keep their ID from `_ag_ui_message_id`;
 * - model output uses the ADK event ID;
 * - backend tool results use `<eventId>:<toolCallId>`.
 */
export function sessionToMessages(session: Session): Message[] {
  const messages: Message[] = [];
  const seen = new Set<string>();
  const push = (message: Message) => {
    if (seen.has(message.id)) return;
    seen.add(message.id);
    messages.push(message);
  };

  for (const event of session.events as Event[]) {
    if (event.partial) continue;
    if (BOOKKEEPING_INVOCATIONS.some((p) => event.invocationId?.startsWith(p))) continue;
    const parts = event.content?.parts ?? [];
    if (parts.length === 0) continue;

    const clientId = event.customMetadata?.[MESSAGE_ID_KEY];
    const fromClient = typeof clientId === "string";

    if (event.content?.role === "model") {
      const text = parts
        .filter((p) => typeof p.text === "string" && !p.thought)
        .map((p) => p.text)
        .join("");
      const toolCalls: ToolCall[] = parts
        .filter((p) => p.functionCall?.name)
        .map((p, i) => ({
          id: p.functionCall!.id ?? `${event.id}:call:${i}`,
          type: "function",
          function: { name: p.functionCall!.name!, arguments: JSON.stringify(p.functionCall!.args ?? {}) },
        }));
      if (!text && toolCalls.length === 0) continue;
      push({
        id: fromClient ? clientId : event.id,
        role: "assistant",
        ...(text ? { content: text } : {}),
        ...(toolCalls.length ? { toolCalls } : {}),
      });
      continue;
    }

    // role "user": either the user's own text, or tool results.
    const text = parts.filter((p) => typeof p.text === "string").map((p) => p.text).join("");
    if (text) push({ id: fromClient ? clientId : event.id, role: "user", content: text });

    parts.forEach((part, index) => {
      const response = part.functionResponse;
      if (!response) return;
      const toolCallId = response.id || `${event.id}:result:${index}`;
      push({
        id: fromClient ? clientId : `${event.id}:${toolCallId}`,
        role: "tool",
        toolCallId,
        content: toolResultContent(response.response),
      });
    });
  }
  return messages;
}

/** The session-scoped state the UI owns, without the bridge's private keys or ADK scopes. */
export function sessionToUiState(session: Session): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(session.state ?? {}).filter(
      ([key]) => !key.startsWith(BRIDGE_STATE_PREFIX) && !SCOPED_STATE_PREFIXES.some((p) => key.startsWith(p)),
    ),
  );
}
