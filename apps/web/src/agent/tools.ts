import { FunctionTool } from "@google/adk";
import { z } from "zod";
import { type Draft, draftSchema, posterFields } from "@repo/schemas";
import { DRAFT_KEY } from "./draft";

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
