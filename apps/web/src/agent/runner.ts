import { EventType, type BaseEvent } from "@ag-ui/core";
import { InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { Observable } from "rxjs";
import { APP_NAME, USER_ID, sessionService } from "./config";
import { sessionToMessages, sessionToUiState } from "./history";

type ConnectRequest = Parameters<InMemoryAgentRunner["connect"]>[0];

/**
 * CopilotKit's in-memory runner, plus restoring threads from ADK sessions.
 *
 * The in-memory runner replays threads it has seen since the server started. For any
 * other thread (after a restart, or on another instance) it has nothing, so this loads
 * the saved ADK session and sends its messages and state as snapshots instead.
 */
export class AdkSessionRunner extends InMemoryAgentRunner {
  override connect(request: ConnectRequest): Observable<BaseEvent> {
    const inMemory = this.getThreadEvents(request.threadId, { ownerId: USER_ID }).length > 0;
    if (inMemory) return super.connect(request);

    return new Observable<BaseEvent>((subscriber) => {
      this.isRunning({ threadId: request.threadId })
        .then(async (running) => {
          // A first run still in flight isn't in the store's history yet: stream it live.
          if (running) return void super.connect(request).subscribe(subscriber);
          const session = await sessionService.getSession({ appName: APP_NAME, userId: USER_ID, sessionId: request.threadId });
          if (session) {
            const runId = `restore-${request.threadId}`;
            subscriber.next({ type: EventType.RUN_STARTED, threadId: request.threadId, runId } as BaseEvent);
            subscriber.next({ type: EventType.MESSAGES_SNAPSHOT, messages: sessionToMessages(session) } as BaseEvent);
            subscriber.next({ type: EventType.STATE_SNAPSHOT, snapshot: sessionToUiState(session) } as BaseEvent);
            subscriber.next({ type: EventType.RUN_FINISHED, threadId: request.threadId, runId } as BaseEvent);
          }
          subscriber.complete();
        })
        .catch((error) => subscriber.error(error));
    });
  }
}
