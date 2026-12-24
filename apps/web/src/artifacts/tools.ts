import { type Context, FunctionTool } from "@google/adk";
import {
  type ArtifactRecord,
  type ArtifactToolResult,
  GET_ARTIFACT_TOOL,
  UPDATE_ARTIFACT_TOOL,
  createToolName,
} from "@repo/schemas";
import { z } from "zod";
import { artifacts, chatScope } from "./index";
import { ArtifactError } from "./manager";
import type { AnyRecipe } from "./recipe";
import { recipes } from "./recipes";

function scopeOf(context: Context | undefined) {
  if (!context) throw new Error("Artifact tools need a tool context");
  return chatScope(context.session.id);
}

const toResult = ({ id, type, status, revision }: ArtifactRecord): ArtifactToolResult => ({
  ok: true,
  id,
  type,
  status,
  revision: status === "creating" ? revision + 1 : revision,
});

/** One tool per recipe, so the model gets each recipe's exact parameters. */
function createTool(recipe: AnyRecipe) {
  return new FunctionTool({
    name: createToolName(recipe.name),
    description: recipe.description,
    parameters: recipe.input as z.ZodObject,
    execute: async (args, context): Promise<ArtifactToolResult> => {
      const scope = scopeOf(context);
      const prepared = recipe.prepare ? recipe.prepare(args, context!) : { input: args };
      if ("error" in prepared) return { ok: false, ...prepared };
      try {
        return toResult(await artifacts.create(scope, recipe, prepared.input));
      } catch (error) {
        console.error(`Recipe ${recipe.name} failed`, error);
        return { ok: false, error: "The artifact could not be created." };
      }
    },
  });
}

const updateTool = new FunctionTool({
  name: UPDATE_ARTIFACT_TOOL,
  description: "Change an artifact made earlier in this chat. Only landing pages support this.",
  parameters: z.object({
    id: z.string().describe("The id returned when the artifact was created"),
    instruction: z.string().describe("What to change"),
  }),
  execute: async ({ id, instruction }, context): Promise<ArtifactToolResult> => {
    try {
      return toResult(await artifacts.update(scopeOf(context), id, instruction));
    } catch (error) {
      if (error instanceof ArtifactError) return { ok: false, error: error.message };
      console.error(`Updating artifact ${id} failed`, error);
      return { ok: false, error: "The artifact could not be updated." };
    }
  },
});

const getTool = new FunctionTool({
  name: GET_ARTIFACT_TOOL,
  description: "Check whether an artifact made earlier in this chat is ready, still being created, or failed.",
  parameters: z.object({ id: z.string().describe("The id returned when the artifact was created") }),
  execute: async ({ id }, context) => {
    const snapshot = await artifacts.get(scopeOf(context), id);
    if (!snapshot) return { ok: false, error: "There is no artifact with that ID in this chat." };
    const { title, type, status, error } = snapshot.record;
    return { ok: true, id, title, type, status, error, progress: snapshot.job };
  },
});

export const artifactTools = [...Object.values(recipes).map((recipe) => createTool(recipe)), updateTool, getTool];
