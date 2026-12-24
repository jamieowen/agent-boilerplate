/**
 * Names of the recipes the agent can make artifacts with. The recipes themselves are server code
 * (apps/web/src/artifacts/recipes); the names are here so the chat knows which tool calls to draw.
 */
export const recipeNames = ["poster", "brief", "illustration", "landing_page"] as const;
export type RecipeName = (typeof recipeNames)[number];

export const createToolName = (recipe: RecipeName) => `create_${recipe}` as const;
export const UPDATE_ARTIFACT_TOOL = "update_artifact";
export const GET_ARTIFACT_TOOL = "get_artifact";
