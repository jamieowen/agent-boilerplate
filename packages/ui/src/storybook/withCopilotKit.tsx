import { CopilotChatConfigurationProvider, CopilotKitProvider } from "@copilotkit/react-core/v2";
import type { Decorator } from "@storybook/react-vite";
import { ArtifactProvider } from "../artifacts";
import { ChatToolRenderers } from "../chat";
import { fixtureArtifactClient } from "../fixtures/artifacts";

/*
 * Chat stories render CopilotKit's real components with fixed messages and no backend.
 * The provider still asks its runtime what it supports at start-up, so this answers that one
 * request with a stub in the shape our runtime returns, and nothing leaves the browser.
 */
const STUB_URL = "/storybook-copilotkit";
export const STORY_AGENT_ID = "assistant";

const runtimeInfo = {
  version: "1.93.1",
  agents: { [STORY_AGENT_ID]: { name: STORY_AGENT_ID, description: "" } },
  audioFileTranscriptionEnabled: false,
  mode: "sse",
  telemetryDisabled: true,
};

let installed = false;
function installRuntimeStub() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!new URL(url, location.href).pathname.startsWith(STUB_URL)) return realFetch(input, init);
    const isInfo = url.endsWith("/info") || (typeof init?.body === "string" && init.body.includes('"info"'));
    return Promise.resolve(
      isInfo
        ? Response.json(runtimeInfo)
        : new Response("Storybook has no agent runtime", { status: 501 }),
    );
  };
}

/** Wraps a story in CopilotKit with our tool-call renderers registered and fixed artifacts. */
export const withCopilotKit: Decorator = (Story) => {
  installRuntimeStub();
  return (
    <CopilotKitProvider runtimeUrl={STUB_URL} enableInspector={false}>
      <CopilotChatConfigurationProvider agentId={STORY_AGENT_ID} threadId="storybook" labels={{ chatInputPlaceholder: "Describe your event…" }}>
        <ChatToolRenderers />
        <ArtifactProvider client={fixtureArtifactClient}>
          <Story />
        </ArtifactProvider>
      </CopilotChatConfigurationProvider>
    </CopilotKitProvider>
  );
};
