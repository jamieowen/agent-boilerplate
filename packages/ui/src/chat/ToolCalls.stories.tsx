import { CopilotChatView } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as conversations from "../fixtures/conversations";
import { withCopilotKit } from "../storybook/withCopilotKit";
import { messageViewSlot } from "./markdown";

/** Our tool-call cards inside the chat, rendered by the same hooks the app registers. */
const meta = {
  title: "Chat/Tool calls",
  component: CopilotChatView,
  decorators: [(Story) => <div className="h-[560px] w-full bg-background"><Story /></div>, withCopilotKit],
  parameters: { layout: "fullscreen" },
  args: { className: "h-full", isRunning: false, messageView: messageViewSlot },
} satisfies Meta<typeof CopilotChatView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AskChoiceWaiting: Story = { args: { messages: conversations.cardWaiting } };
export const AskChoiceAnswered: Story = { args: { messages: conversations.cardAnswered } };
export const Poster: Story = { args: { messages: conversations.withPoster } };
export const ArtifactNotReady: Story = { args: { messages: conversations.artifactNotReady } };
export const ArtifactInvalid: Story = { args: { messages: conversations.artifactInvalid } };
