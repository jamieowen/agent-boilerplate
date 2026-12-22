import { CopilotChatView } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import * as conversations from "../fixtures/conversations";
import { withCopilotKit } from "../storybook/withCopilotKit";
import { messageViewSlot } from "./markdown";

/**
 * CopilotKit's chat view with our theme and tool cards, fed fixed messages (no backend).
 * The app renders `CopilotChat`, which is this view connected to an agent.
 */
const meta = {
  title: "Chat/ChatView",
  component: CopilotChatView,
  decorators: [
    (Story) => (
      <div className="h-[640px] w-full bg-background">
        <Story />
      </div>
    ),
    withCopilotKit,
  ],
  parameters: { layout: "fullscreen" },
  args: {
    className: "h-full",
    messageView: messageViewSlot,
    messages: conversations.withPoster,
    isRunning: false,
    onSubmitMessage: fn(),
    onStop: fn(),
  },
} satisfies Meta<typeof CopilotChatView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No messages yet: CopilotKit's welcome screen. */
export const Empty: Story = { args: { messages: [] } };
export const AskingAQuestion: Story = { args: { messages: conversations.cardWaiting } };
export const WithPoster: Story = {};
/** Long enough to scroll: only the messages move, the input stays at the bottom. */
export const LongConversation: Story = { args: { messages: conversations.long } };
/** While the agent runs, the send button becomes Stop. */
export const Running: Story = { args: { messages: conversations.userAsks, isRunning: true } };
export const Markdown: Story = { args: { messages: conversations.markdown } };
export const WithSuggestions: Story = {
  args: {
    messages: conversations.withPoster,
    suggestions: [
      { title: "Make it bold", message: "Switch to the bold style", isLoading: false },
      { title: "Shorter subtitle", message: "Make the subtitle shorter", isLoading: false },
    ],
    onSelectSuggestion: fn(),
  },
};
