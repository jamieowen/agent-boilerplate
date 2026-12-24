import type { ComponentType } from "react";
import type { RuntimeComponentName, RuntimeComponentProps } from "@repo/schemas";
import { Poster } from "./Poster";

// Static, self-contained and pixel-stable, because a future headless renderer will screenshot
// them. Never import from ../../cards or the chat.
export { Poster } from "./Poster";

/** The React component behind each name in the `runtime-component` schema. */
export const runtimeComponents = {
  poster: Poster,
} satisfies { [K in RuntimeComponentName]: ComponentType<RuntimeComponentProps[K]> };
