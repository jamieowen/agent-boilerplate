"use client";

import { CopilotChat, CopilotKitProvider, useAgent } from "@copilotkit/react-core/v2";
import { SessionList } from "@repo/ui/sessions";
import { useEffect, useRef } from "react";
import { useSessions } from "@/sessions/useSessions";
import { useThreadId } from "@/sessions/useThreadId";
import { useArtifactRenderer } from "@/tool-ui/useArtifactRenderer";
import { useAskChoice } from "@/tool-ui/useAskChoice";

const AGENT_ID = "assistant";

function DraftPanel() {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const draft = (agent.state as { draft?: Record<string, string> } | undefined)?.draft ?? {};
  return (
    <aside className="draft">
      <h3>Draft</h3>
      {Object.keys(draft).length === 0 ? (
        <p className="muted">Nothing captured yet.</p>
      ) : (
        <dl>
          {Object.entries(draft).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}

/** Calls `onIdle` whenever an agent run finishes, so the sessions list picks up new chats and titles. */
function useOnRunFinished(onIdle: () => void) {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const wasRunning = useRef(false);
  useEffect(() => {
    if (wasRunning.current && !agent.isRunning) onIdle();
    wasRunning.current = agent.isRunning;
  }, [agent.isRunning, onIdle]);
}

function App() {
  useAskChoice();
  useArtifactRenderer();
  const { threadId, setThreadId, newThread } = useThreadId();
  const { sessions, loading, refresh, remove } = useSessions();
  useOnRunFinished(refresh);

  const deleteSession = async (id: string) => {
    if (id === threadId) newThread();
    await remove(id);
  };

  return (
    <main className="layout">
      <aside className="sessions">
        <SessionList
          sessions={sessions}
          activeId={threadId}
          loading={loading}
          onSelect={setThreadId}
          onNew={newThread}
          onDelete={deleteSession}
        />
      </aside>
      {threadId ? (
        <CopilotChat agentId={AGENT_ID} threadId={threadId} labels={{ chatInputPlaceholder: "Describe your event…" }} />
      ) : (
        <div />
      )}
      <DraftPanel />
    </main>
  );
}

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit">
      <App />
    </CopilotKitProvider>
  );
}
