"use client";

import { CopilotChat, CopilotKitProvider, useAgent } from "@copilotkit/react-core/v2";
import { posterFields } from "@repo/schemas";
import { ArtifactPanel, ArtifactProvider, useArtifactViewer } from "@repo/ui/artifacts";
import { ChatToolRenderers, messageViewSlot } from "@repo/ui/chat";
import { DraftPanel } from "@repo/ui/draft";
import { AppShell } from "@repo/ui/layout";
import { SessionList } from "@repo/ui/sessions";
import { useEffect, useMemo, useRef } from "react";
import { createArtifactClient } from "@/artifacts/client";
import { AppThemeToggle } from "@/components/ThemeProvider";
import { useSessions } from "@/sessions/useSessions";
import { useThreadId } from "@/sessions/useThreadId";

const AGENT_ID = "assistant";

// CopilotKit's inspector: development only, and opt-in, because its bubble is fixed to the
// top-right corner over the header. CopilotKit never shows it in production builds.
const inspector = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_COPILOTKIT_INSPECTOR === "true";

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
  const thread = useThreadId();
  const client = useMemo(() => createArtifactClient(thread.threadId ?? ""), [thread.threadId]);
  return (
    <ArtifactProvider client={client}>
      <ChatPage {...thread} />
    </ArtifactProvider>
  );
}

function ChatPage({ threadId, setThreadId, newThread }: ReturnType<typeof useThreadId>) {
  const { opened } = useArtifactViewer();
  const { sessions, loading, refresh, remove } = useSessions();
  useOnRunFinished(refresh);

  const deleteSession = async (id: string) => {
    if (id === threadId) newThread();
    await remove(id);
  };

  return (
    <AppShell
      title="Poster assistant"
      sidebar={
        <SessionList
          sessions={sessions}
          activeId={threadId}
          loading={loading}
          onSelect={setThreadId}
          onNew={newThread}
          onDelete={deleteSession}
        />
      }
      aside={<AgentDraftPanel />}
      asideTitle="Draft"
      panel={opened?.mode === "split" ? <ArtifactPanel /> : undefined}
      actions={<AppThemeToggle />}
    >
      {threadId && (
        <CopilotChat
          agentId={AGENT_ID}
          threadId={threadId}
          className="h-full"
          labels={{ chatInputPlaceholder: "Describe your event…" }}
          input={{ textArea: { "aria-label": "Message" } }}
          messageView={messageViewSlot}
        />
      )}
    </AppShell>
  );
}

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" enableInspector={inspector}>
      <ChatToolRenderers />
      <App />
    </CopilotKitProvider>
  );
}
