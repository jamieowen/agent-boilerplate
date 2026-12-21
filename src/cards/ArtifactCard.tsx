"use client";

import { useRenderTool } from "@copilotkit/react-core/v2";
import { z } from "zod";
import { registry, type ArtifactName } from "@/components/registry";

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

/** Renders the result of the backend `create_artifact` tool from the component registry. */
export function useArtifactCard() {
  useRenderTool({
    name: "create_artifact",
    parameters: z.object({ component: z.string() }),
    render: ({ status, result }) => {
      if (status !== "complete") return <div className="card muted">Creating artifact…</div>;
      const parsed = parseResult(result);
      if (!parsed?.ok) return <div className="card muted">Artifact not ready yet.</div>;
      const entry = registry[parsed.component];
      const props = entry?.schema.safeParse(parsed.props);
      if (!entry || !props?.success) return <div className="card muted">Unknown or invalid artifact.</div>;
      const Component = entry.component;
      return <Component {...props.data} />;
    },
  });
}
