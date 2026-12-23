import type { CopilotChatView } from "@copilotkit/react-core/v2";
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

const artifactCall = (id: string) => ({
  id,
  type: "function" as const,
  function: { name: "create_artifact", arguments: JSON.stringify({ component: "poster" }) },
});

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
    content: JSON.stringify({ ok: true, component: "poster", props: posterFixtures.playful }),
  },
  { id: "a3", role: "assistant", content: "Here's your poster." },
];

export const artifactNotReady: ChatMessages = [
  ...userAsks,
  { id: "a2", role: "assistant", content: "", toolCalls: [artifactCall("call-art")] },
  { id: "t2", role: "tool", toolCallId: "call-art", content: JSON.stringify({ ok: false, missing: ["date", "location"] }) },
  { id: "a3", role: "assistant", content: "I still need the date and the location." },
];

export const artifactInvalid: ChatMessages = [
  ...userAsks,
  { id: "a2", role: "assistant", content: "", toolCalls: [artifactCall("call-art")] },
  { id: "t2", role: "tool", toolCallId: "call-art", content: JSON.stringify({ ok: true, component: "flyer", props: {} }) },
];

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
