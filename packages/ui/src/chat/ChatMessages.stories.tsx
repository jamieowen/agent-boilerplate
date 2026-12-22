import { CopilotChatAssistantMessage, CopilotChatUserMessage } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as conversations from "../fixtures/conversations";
import { withCopilotKit } from "../storybook/withCopilotKit";
import { assistantMessageSlot } from "./markdown";

type Msg = conversations.ChatMessages[number];
const find = (list: conversations.ChatMessages, id: string) => list.find((m) => m.id === id) as Msg;

/** Single messages, as CopilotKit renders them inside the chat view. */
const meta = {
  title: "Chat/Messages",
  decorators: [(Story) => <div className="w-[720px] bg-background p-6"><Story /></div>, withCopilotKit],
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const UserMessage: Story = {
  render: () => <CopilotChatUserMessage message={find(conversations.userAsks, "u1") as never} />,
};

export const LongUserMessage: Story = {
  render: () => <CopilotChatUserMessage message={find(conversations.longUserMessage, "u1") as never} />,
};

export const AssistantText: Story = {
  render: () => <CopilotChatAssistantMessage {...assistantMessageSlot} message={find(conversations.withPoster, "a3") as never} />,
};

export const AssistantMarkdown: Story = {
  render: () => <CopilotChatAssistantMessage {...assistantMessageSlot} message={find(conversations.markdown, "a1") as never} />,
};

/** An assistant message with a tool call renders the call's card under its text. */
export const AssistantWithToolCall: Story = {
  render: () => (
    <CopilotChatAssistantMessage {...assistantMessageSlot} message={find(conversations.cardAnswered, "a1") as never} messages={conversations.cardAnswered as never} />
  ),
};
