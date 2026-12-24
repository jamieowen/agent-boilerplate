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
export const Document: Story = { args: { messages: conversations.withDocument } };
export const Image: Story = { args: { messages: conversations.withImage } };
export const WebApp: Story = { args: { messages: conversations.withApp } };
export const ArtifactCreating: Story = { args: { messages: conversations.artifactCreating } };
export const ArtifactUpdating: Story = { args: { messages: conversations.artifactUpdating } };
export const ArtifactFailed: Story = { args: { messages: conversations.artifactFailed } };
export const ArtifactDeleted: Story = { args: { messages: conversations.artifactDeleted } };
/** From a chat saved before artifacts were stored. */
export const LegacyPoster: Story = { args: { messages: conversations.legacyPoster } };
