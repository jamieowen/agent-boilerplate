import { type Context, LlmAgent } from "@google/adk";
import { MockLlm } from "./mock-model";
import { createArtifact, setField } from "./tools";

const modelName = process.env.ADK_MODEL ?? "gemini-2.5-flash";

export const TITLE_KEY = "title";

/** Names a new session after the user's first message, for the sessions list. */
function setTitle(context: Context) {
  if (context.state.get(TITLE_KEY)) return undefined;
  const text = context.userContent?.parts?.map((p) => p.text ?? "").join(" ").trim();
  if (text) context.state.set(TITLE_KEY, text.length > 60 ? `${text.slice(0, 57)}…` : text);
  return undefined;
}

export const rootAgent = new LlmAgent({
  name: "poster_assistant",
  model: modelName === "mock" ? new MockLlm() : modelName,
  description: "Helps the user design an event poster.",
  instruction: `You help the user design an event poster.

The poster needs: title, subtitle, date, location, style (bold, minimal or playful).
Current draft: {draft?}

- Ask for missing fields one or two at a time.
- When the user has to pick between a few options (such as the style), call ask_choice
  instead of listing them in text. Its result is the user's answer.
- Save each field with set_field as soon as the user gives or confirms it.
- When every field is set, call create_artifact with component "poster".
  If it reports missing fields, ask for them.`,
  tools: [setField, createArtifact],
  beforeAgentCallback: setTitle,
});
