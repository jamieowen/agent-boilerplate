import { z } from "zod";

/** Props of the Poster artifact. Shared by the agent's tools and the React component. */
export const posterSchema = z.object({
  title: z.string().describe("Main headline"),
  subtitle: z.string().describe("Line under the headline"),
  date: z.string().describe("When the event happens, as the user wrote it"),
  location: z.string().describe("Where the event happens"),
  style: z.enum(["bold", "minimal", "playful"]).describe("Visual style"),
});

export type PosterProps = z.infer<typeof posterSchema>;

/** The draft the agent builds up during the chat: any subset of the props. */
export const draftSchema = posterSchema.partial();
export type Draft = z.infer<typeof draftSchema>;

export const posterFields = Object.keys(posterSchema.shape) as (keyof PosterProps)[];
