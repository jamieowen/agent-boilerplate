import { LlmAgent } from "@google/adk";
import { MockLlm } from "./mock-model";
import { createArtifact, setField } from "./tools";

const modelName = process.env.ADK_MODEL ?? "gemini-2.5-flash";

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
});
