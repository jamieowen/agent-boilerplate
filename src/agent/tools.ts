import { FunctionTool } from "@google/adk";
import { z } from "zod";
import { type Draft, draftSchema, posterFields, posterSchema } from "@/schemas/poster";

export const DRAFT_KEY = "draft";

const fieldName = z.enum(posterFields as [string, ...string[]]);

/** Capture: write one validated field into the draft in session state. */
export const setField = new FunctionTool({
  name: "set_field",
  description: "Save one field of the poster draft once the user has given or confirmed it.",
  parameters: z.object({
    name: fieldName.describe("Which field to set"),
    value: z.string().describe("The value for the field"),
  }),
  execute: ({ name, value }, ctx) => {
    if (!ctx) throw new Error("set_field needs a tool context");
    const current = ctx.state.get<Draft>(DRAFT_KEY, {}) ?? {};
    const parsed = draftSchema.safeParse({ ...current, [name]: value });
    if (!parsed.success) return { ok: false, error: z.prettifyError(parsed.error) };
    ctx.state.set(DRAFT_KEY, parsed.data);
    return { ok: true, draft: parsed.data };
  },
});

/** Artifact: validate the draft against the component schema and hand it to the chat to render. */
export const createArtifact = new FunctionTool({
  name: "create_artifact",
  description: "Show the finished poster in the chat. Call only when every field of the draft is set.",
  parameters: z.object({
    component: z.enum(["poster"]).describe("Which artifact component to render"),
  }),
  execute: ({ component }, ctx) => {
    if (!ctx) throw new Error("create_artifact needs a tool context");
    const draft = ctx.state.get<Draft>(DRAFT_KEY, {}) ?? {};
    const parsed = posterSchema.safeParse(draft);
    if (!parsed.success) {
      const missing = posterFields.filter((f) => draft[f] === undefined);
      return { ok: false, missing, error: z.prettifyError(parsed.error) };
    }
    return { ok: true, component, props: parsed.data };
  },
});
