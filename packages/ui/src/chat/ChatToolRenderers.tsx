"use client";

import { ArtifactToolRenderers } from "./ArtifactToolRenderers";
import { useAskChoice } from "./useAskChoice";

/** Registers the ask_choice card and the artifact renderers with CopilotKit. Shows nothing itself. */
export function ChatToolRenderers() {
  useAskChoice();
  return <ArtifactToolRenderers />;
}
