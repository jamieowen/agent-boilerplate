import type { Meta, StoryObj } from "@storybook/react-vite";
import { posterFields } from "@repo/schemas";
import { posterFixtures } from "../fixtures/poster";
import { DraftPanel } from "./DraftPanel";

const meta = {
  title: "Draft/DraftPanel",
  component: DraftPanel,
  args: { fields: posterFields, draft: {} },
  decorators: [(Story) => <div className="w-72 rounded-lg border bg-background"><Story /></div>],
} satisfies Meta<typeof DraftPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const PartFilled: Story = { args: { draft: { title: "Launch Night", style: "playful" } } };
export const Complete: Story = { args: { draft: { ...posterFixtures.playful } } };
/** No field list: shows only what has been captured. */
export const NoFieldList: Story = { args: { fields: undefined, draft: { title: "Launch Night" } } };
