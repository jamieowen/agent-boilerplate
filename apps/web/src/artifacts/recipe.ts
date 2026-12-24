import type { Context } from "@google/adk";
import type { ArtifactData, ArtifactMode, ArtifactType, RecipeName } from "@repo/schemas";
import type { z } from "zod";
import type { JobContext } from "./jobs";
import type { SandboxProvider } from "./sandbox";

/** What `run` and `update` can use. */
export interface BuildContext {
  /** Report progress with `job.step("Rendering", 0.6)`. A no-op for recipes that aren't in the background. */
  job: JobContext;
  /** Stores a file beside the artifact and returns the path to put in its data. */
  files: { save(name: string, content: string | Uint8Array, mimeType: string): Promise<string> };
  sandbox: SandboxProvider;
}

export type Prepared<I> = { input: I } | { error: string; missing?: string[] };

/**
 * A named way of making one kind of artifact. Each becomes a `create_<name>` tool for the agent.
 *
 * T: the artifact type it outputs. P: the tool's parameters. I: what `run` receives, which is
 * the parameters unless `prepare` changes them.
 */
export interface Recipe<T extends ArtifactType, P extends z.ZodObject, I = z.infer<P>> {
  name: RecipeName;
  type: T;
  /** Shown to the model. */
  description: string;
  /** The tool's parameters. */
  input: P;
  title: (input: I) => string;
  /** True: the tool returns at once and the build continues as a job. False: it runs in the tool call. */
  background: boolean;
  /** Overrides the type's default. */
  defaultMode?: ArtifactMode;
  /** Runs in the tool call, before anything is stored: read session state, or refuse with an error. */
  prepare?: (args: z.infer<P>, context: Context) => Prepared<I>;
  run: (build: BuildContext & { input: I }) => Promise<ArtifactData[T]>;
  /** Changes a finished artifact. Without it, `update_artifact` refuses. */
  update?: (build: BuildContext & { data: ArtifactData[T]; instruction: string }) => Promise<ArtifactData[T]>;
  /** Releases anything held outside ADK's storage when the artifact is deleted. */
  dispose?: (options: { data: ArtifactData[T]; sandbox: SandboxProvider }) => Promise<void>;
}

// The recipes differ in every type parameter, so a list of them has to be loose.
export type AnyRecipe = Recipe<any, any, any>;

export function defineRecipe<T extends ArtifactType, P extends z.ZodObject, I = z.infer<P>>(recipe: Recipe<T, P, I>) {
  return recipe;
}
