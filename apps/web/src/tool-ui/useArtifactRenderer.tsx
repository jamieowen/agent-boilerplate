"use client";

import { useRenderTool } from "@copilotkit/react-core/v2";
import { registry, type ArtifactName } from "@repo/ui/artifacts";
import { StatusCard } from "@repo/ui/cards";
import { z } from "zod";

type ArtifactResult =
  | { ok: true; component: ArtifactName; props: unknown }
  | { ok: false; missing?: string[]; error?: string };

function parseResult(result: unknown): ArtifactResult | undefined {
  if (result == null) return undefined;
  try {
    return (typeof result === "string" ? JSON.parse(result) : result) as ArtifactResult;
  } catch {
    return undefined;
  }
}

/** Renders the result of the backend `create_artifact` tool from the artifact registry. */
export function useArtifactRenderer() {
  useRenderTool({
    name: "create_artifact",
    parameters: z.object({ component: z.string() }),
    render: ({ status, result }) => {
      if (status !== "complete") return <StatusCard tone="loading">Creating artifact…</StatusCard>;
      const parsed = parseResult(result);
      if (!parsed?.ok) return <StatusCard>Artifact not ready yet.</StatusCard>;
      const entry = registry[parsed.component];
      const props = entry?.schema.safeParse(parsed.props);
      if (!entry || !props?.success) return <StatusCard tone="error">Unknown or invalid artifact.</StatusCard>;
      const Component = entry.component;
      return <Component {...props.data} />;
    },
  });
}
