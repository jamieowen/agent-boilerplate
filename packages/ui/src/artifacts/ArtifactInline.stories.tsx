import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ArtifactFixture, fixtureArtifactClient } from "../fixtures/artifacts";
import { ArtifactInline } from "./ArtifactInline";
import { ArtifactProvider } from "./ArtifactProvider";

/** Every artifact type and state as it appears in a message. The buttons work. */
const meta = {
  title: "Artifacts/Inline",
  component: ArtifactInline,
  decorators: [(Story) => <ArtifactProvider client={fixtureArtifactClient}><Story /></ArtifactProvider>],
} satisfies Meta<typeof ArtifactInline>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (id: ArtifactFixture | "deleted"): Story => ({ args: { id } });

export const RuntimeComponent = story("poster");
export const Document = story("document");
export const Image = story("image");
export const Video = story("video");
export const Audio = story("audio");
export const SandboxApp = story("app");
export const Queued = story("queued");
export const Creating = story("creating");
export const Failed = story("failed");
export const Invalid = story("invalid");
export const Deleted = story("deleted");
