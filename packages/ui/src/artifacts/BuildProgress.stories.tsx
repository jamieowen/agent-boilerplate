import type { Meta, StoryObj } from "@storybook/react-vite";
import { BuildProgress } from "./BuildProgress";

const meta = {
  title: "Artifacts/Build progress",
  component: BuildProgress,
  args: { title: "Landing page", job: { step: "Writing code", progress: 0.35 } },
} satisfies Meta<typeof BuildProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Creating: Story = {};
export const Updating: Story = { args: { updating: true } };
export const Starting: Story = { args: { job: undefined } };
