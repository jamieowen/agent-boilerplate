"use client";

import { CopilotChat, CopilotKitProvider, useAgent } from "@copilotkit/react-core/v2";
import { useArtifactRenderer } from "@/tool-ui/useArtifactRenderer";
import { useAskChoice } from "@/tool-ui/useAskChoice";

function DraftPanel() {
  const { agent } = useAgent({ agentId: "assistant" });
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

function Chat() {
  useAskChoice();
  useArtifactRenderer();
  return (
    <main className="layout">
      <CopilotChat agentId="assistant" labels={{ chatInputPlaceholder: "Describe your event…" }} />
      <DraftPanel />
    </main>
  );
}

export default function Page() {
  return (
    <CopilotKitProvider runtimeUrl="/api/copilotkit">
      <Chat />
    </CopilotKitProvider>
  );
}
