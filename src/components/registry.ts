import type { ComponentType } from "react";
import type { z } from "zod";
import { Poster } from "./Poster";
import { posterSchema } from "@/schemas/poster";

/** Every artifact component the agent may show, with the schema its props must satisfy. */
export const registry = {
  poster: { component: Poster, schema: posterSchema },
} satisfies Record<string, { component: ComponentType<any>; schema: z.ZodType }>;

export type ArtifactName = keyof typeof registry;
