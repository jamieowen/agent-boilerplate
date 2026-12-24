import { type Draft, type PosterProps, posterFields, posterSchema } from "@repo/schemas";
import { z } from "zod";
import { DRAFT_KEY } from "@/agent/draft";
import { defineRecipe } from "../recipe";

/** A live React component, built from the draft in session state. */
export const poster = defineRecipe({
  name: "poster",
  type: "runtime-component",
  description: "Show the finished poster in the chat. Call only when every field of the draft is set.",
  input: z.object({}),
  background: false,
  // Annotated because `run` gets the draft here, not the (empty) tool parameters.
  title: (input: PosterProps) => input.title,
  prepare: (_args, context) => {
    const draft = context.state.get<Draft>(DRAFT_KEY, {}) ?? {};
    const parsed = posterSchema.safeParse(draft);
    if (parsed.success) return { input: parsed.data };
    return { error: z.prettifyError(parsed.error), missing: posterFields.filter((field) => draft[field] === undefined) };
  },
  run: async ({ input }) => ({ component: "poster", props: input }),
});
