// Chat wiring: hooks that register our tool-call cards with CopilotKit. Shared by the app and
// the chat stories, so both render tool calls the same way. Cards themselves stay CopilotKit-free.
export { useAskChoice } from "./useAskChoice";
export { ArtifactToolRenderers } from "./ArtifactToolRenderers";

/** Registers every tool-call renderer. Render once inside CopilotKitProvider. */
export { ChatToolRenderers } from "./ChatToolRenderers";

/** Our code rendering for assistant markdown; pass `messageViewSlot` as CopilotChat's `messageView`. */
export { assistantMessageSlot, markdownComponents, messageViewSlot } from "./markdown";
