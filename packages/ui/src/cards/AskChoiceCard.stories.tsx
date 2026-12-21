import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AskChoiceCard } from "./AskChoiceCard";

const meta = {
  title: "Cards/AskChoiceCard",
  component: AskChoiceCard,
  args: {
    question: "Which style should the poster have?",
    options: ["bold", "minimal", "playful"],
    onRespond: fn(),
  },
} satisfies Meta<typeof AskChoiceCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Arguments still streaming from the model. */
export const Streaming: Story = { args: { status: "inProgress", question: "Which style", options: ["bold"] } };

/** Waiting for the user to pick. */
export const Waiting: Story = { args: { status: "executing" } };

/** Answered: the chosen option stays highlighted. */
export const Answered: Story = { args: { status: "complete", answer: "playful" } };

/** Another run is active, so the card does not accept input. */
export const Disabled: Story = { args: { status: "executing", disabled: true } };
