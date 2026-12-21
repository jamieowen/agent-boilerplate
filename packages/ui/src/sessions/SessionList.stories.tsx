import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SessionList } from "./SessionList";

const now = Date.now();
const hour = 60 * 60 * 1000;

const sessions = [
  { id: "a", title: "Poster for the launch night", updatedAt: now - 0.2 * hour },
  { id: "b", title: "Summer fête flyer", updatedAt: now - 3 * hour },
  { id: "c", title: "A very long first message that gets cut off in the list because it does not fit", updatedAt: now - 50 * hour },
];

const meta = {
  title: "Sessions/SessionList",
  component: SessionList,
  args: { sessions, activeId: "a", onSelect: fn(), onNew: fn(), onDelete: fn() },
  decorators: [(Story) => <div style={{ width: 260, height: 360, border: "1px solid #eee" }}><Story /></div>],
} satisfies Meta<typeof SessionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSessions: Story = {};
export const Empty: Story = { args: { sessions: [], activeId: undefined } };
export const Loading: Story = { args: { sessions: [], loading: true } };
