import type { RecipeName } from "@repo/schemas";
import type { AnyRecipe } from "../recipe";
import { brief } from "./brief";
import { illustration } from "./illustration";
import { landingPage } from "./landing-page";
import { poster } from "./poster";

/** Every recipe the agent can use, by the names listed in @repo/schemas. */
export const recipes = {
  poster,
  brief,
  illustration,
  landing_page: landingPage,
} satisfies { [K in RecipeName]: AnyRecipe & { name: RecipeName } };
