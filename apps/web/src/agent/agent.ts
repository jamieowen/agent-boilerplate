import { type Context, LlmAgent } from "@google/adk";
import { artifactTools } from "@/artifacts/tools";
import { MockLlm } from "./mock-model";
import { setField } from "./tools";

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
  description: "Helps the user design an event poster and related material.",
  instruction: `You help the user design an event poster.

The poster needs: title, subtitle, date, location, style (bold, minimal or playful).
Current draft: {draft?}

- Ask for missing fields one or two at a time.
- When the user has to pick between a few options (such as the style), call ask_choice
  instead of listing them in text. Its result is the user's answer.
- Save each field with set_field as soon as the user gives or confirms it.
- When every field is set, call create_poster. If it reports missing fields, ask for them.

You can also make other things for the event when the user asks for them:
- a written document, such as a brief or running order: create_brief
- an illustration: create_illustration
- a small web page: create_landing_page. To change it, call update_artifact with its id.

These appear in the chat by themselves, so don't repeat their contents. Illustrations and
web pages are made in the background: say they are on their way, not that they are done.
If the user asks about one later, check it with get_artifact.`,
  tools: [setField, ...artifactTools],
  beforeAgentCallback: setTitle,
});
