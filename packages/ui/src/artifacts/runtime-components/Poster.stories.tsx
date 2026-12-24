import type { Meta, StoryObj } from "@storybook/react-vite";
import { posterFixtures } from "../../fixtures/poster";
import { Poster } from "./Poster";

const meta = {
  title: "Artifacts/Runtime components/Poster",
  component: Poster,
  args: posterFixtures.bold,
  parameters: {
    docs: { description: { component: "Runtime components ignore the theme: fixed colours and font, the same in light and dark mode." } },
  },
} satisfies Meta<typeof Poster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bold: Story = { args: posterFixtures.bold };
export const Minimal: Story = { args: posterFixtures.minimal };
export const Playful: Story = { args: posterFixtures.playful };
