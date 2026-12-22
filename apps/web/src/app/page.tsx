"use client";

import { CopilotChat, CopilotKitProvider, useAgent } from "@copilotkit/react-core/v2";
import { Sidebar, SidebarProvider } from "@repo/ui/components/ui/sidebar";
import { DraftPanel } from "@repo/ui/draft";
import { SessionList } from "@repo/ui/sessions";
import { posterFields } from "@repo/schemas";
import { useEffect, useRef } from "react";
import { useSessions } from "@/sessions/useSessions";
import { useThreadId } from "@/sessions/useThreadId";
import { useArtifactRenderer } from "@/tool-ui/useArtifactRenderer";
import { useAskChoice } from "@/tool-ui/useAskChoice";

const AGENT_ID = "assistant";

function AgentDraftPanel() {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const draft = (agent.state as { draft?: Record<string, string> } | undefined)?.draft ?? {};
  return <DraftPanel draft={draft} fields={posterFields} />;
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
      <SidebarProvider className="sessions min-h-0">
        <Sidebar collapsible="none" className="w-full">
        <SessionList
          sessions={sessions}
          activeId={threadId}
          loading={loading}
          onSelect={setThreadId}
          onNew={newThread}
          onDelete={deleteSession}
        />
        </Sidebar>
      </SidebarProvider>
      {threadId ? (
        <CopilotChat agentId={AGENT_ID} threadId={threadId} labels={{ chatInputPlaceholder: "Describe your event…" }} />
      ) : (
        <div />
      )}
      <aside className="draft"><AgentDraftPanel /></aside>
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
