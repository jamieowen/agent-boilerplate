import { z } from "zod";
import { artifactModes, artifactTypeNames } from "./types";

/** What is stored for each artifact, as JSON in ADK's artifact service. */
export const artifactRecordSchema = z.object({
  id: z.string(),
  type: z.enum(artifactTypeNames),
  /** The recipe that made it. A plain string, so records outlive a recipe that is removed. */
  recipe: z.string(),
  title: z.string(),
  status: z.enum(["creating", "ready", "failed"]),
  /** Finished builds so far: 0 while the first one runs. */
  revision: z.number().int().nonnegative(),
  jobId: z.string().optional(),
  error: z.string().optional(),
  /** Matches the type's schema. Kept from the last good build during and after a failed update. */
  data: z.unknown().optional(),
  /** Set when the recipe overrides the type's own default. */
  defaultMode: z.enum(artifactModes).optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type ArtifactRecord = z.infer<typeof artifactRecordSchema>;

/** What the UI receives: the record plus live progress, which is never stored. */
export const artifactSnapshotSchema = z.object({
  record: artifactRecordSchema,
  job: z.object({ step: z.string(), progress: z.number().min(0).max(1) }).optional(),
  /** Age by the server's clock, so the browser can tell new from old without trusting its own. */
  ageMs: z.number(),
});
export type ArtifactSnapshot = z.infer<typeof artifactSnapshotSchema>;
export type JobProgress = NonNullable<ArtifactSnapshot["job"]>;

/** What the create and update tools return to the model, and the chat reads the ID from. */
export const artifactToolResultSchema = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    id: z.string(),
    type: z.enum(artifactTypeNames),
    status: z.string(),
    /** The revision this call makes, so its message can follow that build and no later one. */
    revision: z.number(),
  }),
  z.object({ ok: z.literal(false), error: z.string(), missing: z.array(z.string()).optional() }),
]);
export type ArtifactToolResult = z.infer<typeof artifactToolResultSchema>;
