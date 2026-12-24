import { z } from "zod";
import { defineRecipe } from "../recipe";

/** Text the agent writes itself. */
export const brief = defineRecipe({
  name: "brief",
  type: "document",
  description: "Show a longer piece of writing, such as an event brief or a running order, as a document.",
  input: z.object({
    title: z.string().describe("Short title of the document"),
    markdown: z.string().describe("The whole document in Markdown, without repeating the title"),
  }),
  background: false,
  title: (input) => input.title,
  run: async ({ input }) => ({ markdown: input.markdown }),
});
