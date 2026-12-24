import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ArtifactFixture, fixtureArtifactClient } from "../fixtures/artifacts";
import { ArtifactInline } from "./ArtifactInline";
import { ArtifactProvider } from "./ArtifactProvider";

/** An artifact open over the whole window. Close it to see the message it came from. */
const meta = {
  title: "Artifacts/Full screen",
  component: ArtifactInline,
  parameters: { docs: { story: { inline: false, height: "480px" } } },
  decorators: [
    (Story, { args }) => (
      <ArtifactProvider client={fixtureArtifactClient} defaultOpened={{ id: args.id, mode: "fullscreen" }}>
        <Story />
      </ArtifactProvider>
    ),
  ],
} satisfies Meta<typeof ArtifactInline>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (id: ArtifactFixture): Story => ({ args: { id } });

export const RuntimeComponent = story("poster");
export const Document = story("document");
export const Image = story("image");
export const Video = story("video");
export const Audio = story("audio");
export const SandboxApp = story("app");
