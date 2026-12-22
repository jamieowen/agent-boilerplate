"use client";

import { useArtifactRenderer } from "./useArtifactRenderer";
import { useAskChoice } from "./useAskChoice";

/** Registers the ask_choice card and the artifact renderer with CopilotKit. Renders nothing. */
export function ChatToolRenderers() {
  useAskChoice();
  useArtifactRenderer();
  return null;
}
