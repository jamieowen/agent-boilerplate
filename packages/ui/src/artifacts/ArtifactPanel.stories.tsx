import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ArtifactFixture, fixtureArtifactClient } from "../fixtures/artifacts";
import { ArtifactFrame } from "./ArtifactFrame";
import { ArtifactProvider } from "./ArtifactProvider";

/** An artifact open beside the chat. Below 1024px the app shows it full screen instead. */
const meta = {
  title: "Artifacts/Split panel",
  component: ArtifactFrame,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ArtifactProvider client={fixtureArtifactClient}>
        <div className="h-[640px] w-full max-w-3xl border-r bg-background"><Story /></div>
      </ArtifactProvider>
    ),
  ],
} satisfies Meta<typeof ArtifactFrame>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (id: ArtifactFixture): Story => ({ args: { id, mode: "split" } });

export const RuntimeComponent = story("poster");
export const Document = story("document");
export const SandboxApp = story("app");
export const Creating = story("creating");
/** The last good version stays up while the next one builds. */
export const Updating = story("updating");
export const UpdateFailed = story("updateFailed");
