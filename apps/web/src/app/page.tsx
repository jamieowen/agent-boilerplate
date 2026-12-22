"use client";

import { CopilotChat, CopilotKitProvider, useAgent } from "@copilotkit/react-core/v2";
import { posterFields } from "@repo/schemas";
import { Button } from "@repo/ui/components/ui/button";
import { Separator } from "@repo/ui/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@repo/ui/components/ui/sheet";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@repo/ui/components/ui/sidebar";
import { DraftPanel } from "@repo/ui/draft";
import { SessionList } from "@repo/ui/sessions";
import { PanelRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { AppThemeToggle } from "@/components/ThemeProvider";
import { useSessions } from "@/sessions/useSessions";
import { useThreadId } from "@/sessions/useThreadId";
import { useArtifactRenderer } from "@/tool-ui/useArtifactRenderer";
import { useAskChoice } from "@/tool-ui/useAskChoice";

const AGENT_ID = "assistant";

// CopilotKit's inspector: development only, and opt-in, because its bubble is fixed to the
// top-right corner over the header. CopilotKit never shows it in production builds.
const inspector = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_COPILOTKIT_INSPECTOR === "true";

function AgentDraftPanel({ className }: { className?: string }) {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const draft = (agent.state as { draft?: Record<string, string> } | undefined)?.draft ?? {};
  return <DraftPanel draft={draft} fields={posterFields} className={className} />;
}

/** Below 1280px the Draft panel opens as a slide-over from the header instead of a column. */
function DraftSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Show draft">
          <PanelRight aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-80">
        <SheetHeader className="sr-only">
          <SheetTitle>Draft</SheetTitle>
          <SheetDescription>What the assistant has captured so far.</SheetDescription>
        </SheetHeader>
        {/* pr-12 keeps the count badge clear of the sheet's close button. */}
        <AgentDraftPanel className="pr-12" />
      </SheetContent>
    </Sheet>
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
    // The page is fixed to the window (h-dvh): only the chat's message list scrolls, so the
    // input stays at the bottom. Every flex/grid child on the way down needs min-h-0.
    <SidebarProvider className="h-dvh min-h-0 overflow-hidden">
      <Sidebar>
        <SessionList
          sessions={sessions}
          activeId={threadId}
          loading={loading}
          onSelect={setThreadId}
          onNew={newThread}
          onDelete={deleteSession}
        />
      </Sidebar>
      <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger aria-label="Toggle chats" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <h1 className="text-sm font-semibold">Poster assistant</h1>
          <div className="ml-auto flex items-center gap-1">
            <DraftSheet />
            <AppThemeToggle />
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="min-h-0 min-w-0 flex-1">
            {threadId && (
              <CopilotChat
                agentId={AGENT_ID}
                threadId={threadId}
                className="h-full"
                labels={{ chatInputPlaceholder: "Describe your event…" }}
                input={{ textArea: { "aria-label": "Message" } }}
              />
            )}
          </div>
          <aside className="hidden w-72 shrink-0 overflow-y-auto border-l xl:block">
            <AgentDraftPanel />
          </aside>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit" enableInspector={inspector}>
      <App />
    </CopilotKitProvider>
  );
}
