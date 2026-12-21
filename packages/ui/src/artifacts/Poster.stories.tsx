import type { Meta, StoryObj } from "@storybook/react-vite";
import { posterFixtures } from "../fixtures/poster";
import { Poster } from "./Poster";

const meta = {
  title: "Artifacts/Poster",
  component: Poster,
  args: posterFixtures.bold,
} satisfies Meta<typeof Poster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bold: Story = { args: posterFixtures.bold };
export const Minimal: Story = { args: posterFixtures.minimal };
export const Playful: Story = { args: posterFixtures.playful };
