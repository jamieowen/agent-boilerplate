import { CopilotChatView } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { posterFields } from "@repo/schemas";
import { fn } from "storybook/test";
import { DraftPanel } from "../draft";
import * as conversations from "../fixtures/conversations";
import { posterFixtures } from "../fixtures/poster";
import { SessionList } from "../sessions";
import { messageViewSlot } from "../chat";
import { withCopilotKit } from "../storybook/withCopilotKit";
import { ThemeToggle } from "../theme";
import { ArtifactPanel, ArtifactProvider } from "../artifacts";
import { fixtureArtifactClient } from "../fixtures/artifacts";
import { AppShell } from "./AppShell";

const now = Date.now();
const sessions = [
  { id: "a", title: "Poster for the launch night", updatedAt: now - 10 * 60 * 1000 },
  { id: "b", title: "Summer fête flyer", updatedAt: now - 3 * 60 * 60 * 1000 },
];

/** The whole page as the app composes it. Resize the viewport to see the panels collapse. */
const meta = {
  title: "Layout/AppShell",
  component: AppShell,
  decorators: [withCopilotKit],
  parameters: { layout: "fullscreen" },
  args: {
    title: "Poster assistant",
    asideTitle: "Draft",
    sidebar: <SessionList sessions={sessions} activeId="a" onSelect={fn()} onNew={fn()} onDelete={fn()} />,
    aside: <DraftPanel draft={{ ...posterFixtures.playful }} fields={posterFields} />,
    actions: <ThemeToggle onThemeChange={fn()} />,
    children: <CopilotChatView className="h-full" messageView={messageViewSlot} messages={conversations.long} isRunning={false} />,
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};
export const Tablet: Story = { globals: { viewport: { value: "tablet" } } };
export const Phone: Story = { globals: { viewport: { value: "mobile2" } } };
export const EmptyChat: Story = {
  args: {
    aside: <DraftPanel draft={{}} fields={posterFields} />,
    children: <CopilotChatView className="h-full" messageView={messageViewSlot} messages={[]} isRunning={false} />,
  },
};
/** An artifact open beside the chat takes the Draft panel's place. */
export const SplitView: Story = {
  decorators: [
    (Story) => (
      <ArtifactProvider client={fixtureArtifactClient} defaultOpened={{ id: "app", mode: "split" }}>
        <Story />
      </ArtifactProvider>
    ),
  ],
  args: {
    panel: <ArtifactPanel />,
    children: <CopilotChatView className="h-full" messageView={messageViewSlot} messages={conversations.withApp} isRunning={false} />,
  },
};
