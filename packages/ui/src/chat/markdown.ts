import { markdownComponents } from "@repo/ui/lib/markdown";

export { markdownComponents };

/** Props for CopilotChatAssistantMessage. */
export const assistantMessageSlot = { markdownRenderer: { components: markdownComponents } };

/** Pass to CopilotChat / CopilotChatView as `messageView`. */
export const messageViewSlot = { assistantMessage: assistantMessageSlot };
