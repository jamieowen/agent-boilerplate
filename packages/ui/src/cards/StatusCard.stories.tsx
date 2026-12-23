import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusCard } from "./StatusCard";

const meta = {
  title: "Cards/StatusCard",
  component: StatusCard,
  args: { children: "Creating artifact…" },
} satisfies Meta<typeof StatusCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Muted: Story = { args: { children: "Artifact not ready yet." } };
export const Loading: Story = { args: { tone: "loading" } };
export const Error: Story = { args: { tone: "error", children: "Unknown or invalid artifact." } };
