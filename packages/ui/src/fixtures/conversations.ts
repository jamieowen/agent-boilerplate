import type { CopilotChatView } from "@copilotkit/react-core/v2";
import type { ArtifactType } from "@repo/schemas";
import type { ArtifactFixture } from "./artifacts";
import { posterFixtures } from "./poster";

/** AG-UI messages, the same shape the app restores from ADK sessions. */
export type ChatMessages = NonNullable<React.ComponentProps<typeof CopilotChatView>["messages"]>;

const askChoiceCall = {
  id: "call-ask",
  type: "function" as const,
  function: {
    name: "ask_choice",
    arguments: JSON.stringify({ question: "Which style should the poster have?", options: ["bold", "minimal", "playful"] }),
  },
};

const artifactCall = (id: string, name = "create_poster") => ({
  id,
  type: "function" as const,
  function: { name, arguments: "{}" },
});

/** What a create or update tool returns. The chat then finds the artifact by ID in fixtures/artifacts. */
const artifactResult = (id: ArtifactFixture | "deleted", type: ArtifactType, revision = 1) =>
  JSON.stringify({ ok: true, id, type, status: "ready", revision });

export const userAsks: ChatMessages = [{ id: "u1", role: "user", content: "Make me a poster" }];

/** The agent has asked; the card waits for an answer. */
export const cardWaiting: ChatMessages = [
  ...userAsks,
  { id: "a1", role: "assistant", content: "Let's make a poster. First, a style:", toolCalls: [askChoiceCall] },
];

/** The user picked "playful". */
export const cardAnswered: ChatMessages = [
  ...cardWaiting,
  { id: "t1", role: "tool", toolCallId: "call-ask", content: "playful" },
];

/** The whole flow: card answered, then the poster. */
export const withPoster: ChatMessages = [
  ...cardAnswered,
  { id: "a2", role: "assistant", content: "", toolCalls: [artifactCall("call-art")] },
  {
    id: "t2",
    role: "tool",
    toolCallId: "call-art",
    content: artifactResult("poster", "runtime-component"),
  },
  { id: "a3", role: "assistant", content: "Here's your poster." },
];

export const artifactNotReady: ChatMessages = [
  ...userAsks,
  { id: "a2", role: "assistant", content: "", toolCalls: [artifactCall("call-art")] },
  { id: "t2", role: "tool", toolCallId: "call-art", content: JSON.stringify({ ok: false, error: "Some fields are missing.", missing: ["date", "location"] }) },
  { id: "a3", role: "assistant", content: "I still need the date and the location." },
];

export const artifactInvalid: ChatMessages = [
  ...userAsks,
  { id: "a2", role: "assistant", content: "", toolCalls: [artifactCall("call-art")] },
  { id: "t2", role: "tool", toolCallId: "call-art", content: JSON.stringify({ ok: true, component: "flyer", props: {} }) },
];

/** One exchange that ends in an artifact. */
const artifactChat = (ask: string, tool: string, content: string, reply: string): ChatMessages => [
  { id: "u1", role: "user", content: ask },
  { id: "a1", role: "assistant", content: "", toolCalls: [artifactCall("call-1", tool)] },
  { id: "t1", role: "tool", toolCallId: "call-1", content },
  { id: "a2", role: "assistant", content: reply },
];

export const withDocument = artifactChat("Write a brief", "create_brief", artifactResult("document", "document"), "Here's a brief for the evening.");
export const withImage = artifactChat("Make an illustration", "create_illustration", artifactResult("image", "media"), "The illustration is on its way.");
export const withApp = artifactChat("Build a web page", "create_landing_page", artifactResult("app", "sandbox-app"), "Your page is being built.");
export const artifactCreating = artifactChat("Build a web page", "create_landing_page", artifactResult("creating", "sandbox-app"), "Your page is being built.");
export const artifactFailed = artifactChat("Make an illustration", "create_illustration", artifactResult("failed", "media"), "The illustration is on its way.");
export const artifactDeleted = artifactChat("Make an illustration", "create_illustration", artifactResult("deleted", "media"), "The illustration is on its way.");

/** A page, then a change to it that is still being built. */
export const artifactUpdating: ChatMessages = [
  ...artifactChat("Build a web page", "create_landing_page", artifactResult("updating", "sandbox-app"), "Your page is being built."),
  { id: "u2", role: "user", content: "Make the button green" },
  { id: "a3", role: "assistant", content: "", toolCalls: [artifactCall("call-2", "update_artifact")] },
  { id: "t2", role: "tool", toolCallId: "call-2", content: artifactResult("updating", "sandbox-app", 2) },
  { id: "a4", role: "assistant", content: "I'm changing the page now." },
];

/** Saved before artifacts were stored: the tool result holds the whole poster. */
export const legacyPoster = artifactChat(
  "Make me a poster",
  "create_artifact",
  JSON.stringify({ ok: true, component: "poster", props: posterFixtures.bold }),
  "Here's your poster.",
);

/** Every markdown element the assistant may use. */
export const markdown: ChatMessages = [
  { id: "u1", role: "user", content: "Show me what you can format." },
  {
    id: "a1",
    role: "assistant",
    content: [
      "## A heading",
      "",
      "Some **bold**, some *italic*, `inline code` and a [link](https://example.com).",
      "",
      "- A bullet",
      "- Another bullet",
      "",
      "1. First",
      "2. Second",
      "",
      "> A quotation.",
      "",
      "```ts",
      "const poster = {",
      "  title: \"Launch Night\",",
      "  style: \"playful\",",
      "};",
      "```",
      "",
      "| Field | Value |",
      "| --- | --- |",
      "| Title | Launch Night |",
      "| Style | playful |",
    ].join("\n"),
  },
];

/** Long enough to scroll, to check the input stays at the bottom. */
export const long: ChatMessages = [
  ...withPoster,
  ...Array.from({ length: 8 }, (_, i): ChatMessages => [
    { id: `lu${i}`, role: "user", content: `Follow-up message ${i + 1}: could the subtitle be a little shorter?` },
    { id: `la${i}`, role: "assistant", content: "Sure. Here's a shorter option: **An evening of demos.** Want me to update the poster?" },
  ]).flat(),
];

export const longUserMessage: ChatMessages = [
  {
    id: "u1",
    role: "user",
    content:
      "We're running a launch night at the Old Library on Friday 9 January at 7pm. It's an evening of short demos from the team, with drinks afterwards. I'd like something fun but readable from across a room, and the date and place should be easy to spot.",
  },
];
