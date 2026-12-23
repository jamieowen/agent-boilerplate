import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Sidebar, SidebarProvider } from "../components/ui/sidebar";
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
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <SidebarProvider className="min-h-[420px]">
        <Sidebar collapsible="none" className="border-r">
          <Story />
        </Sidebar>
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof SessionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithSessions: Story = {};
export const Empty: Story = { args: { sessions: [], activeId: undefined } };
export const Loading: Story = { args: { sessions: [], loading: true } };
/** Without a delete handler there is no delete action. */
export const ReadOnly: Story = { args: { onDelete: undefined } };
