import { CopilotChatInput } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { withCopilotKit } from "../storybook/withCopilotKit";

/** CopilotKit's message box. Enter sends, Shift+Enter adds a line, it grows to a maximum height. */
const meta = {
  title: "Chat/Input",
  component: CopilotChatInput,
  decorators: [(Story) => <div className="w-[720px] bg-background p-6"><Story /></div>, withCopilotKit],
  args: { onSubmitMessage: fn(), onStop: fn(), onChange: fn(), textArea: { "aria-label": "Message" } },
} satisfies Meta<typeof CopilotChatInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithText: Story = { args: { value: "A poster for our launch night" } };
export const MultiLine: Story = { args: { value: "Line one\nLine two\nLine three" } };
/** At its maximum height the box scrolls inside. */
export const MaximumHeight: Story = {
  args: { value: Array.from({ length: 14 }, (_, i) => `Line ${i + 1}`).join("\n") },
};
/** While the agent runs, Send becomes Stop. */
export const Running: Story = { args: { isRunning: true } };
