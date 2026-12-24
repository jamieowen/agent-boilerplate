"use client";

import { useRenderTool } from "@copilotkit/react-core/v2";
import { UPDATE_ARTIFACT_TOOL, artifactToolResultSchema, createToolName, posterSchema, recipeNames } from "@repo/schemas";
import { useEffect } from "react";
import { z } from "zod";
import { ArtifactInline, ArtifactUpdateNote, Poster, useArtifactClient } from "../artifacts";
import { StatusCard } from "../cards";

function parseJson(result: unknown): unknown {
  if (typeof result !== "string") return result;
  try {
    return JSON.parse(result);
  } catch {
    return undefined;
  }
}

/** Finds the artifact a tool made or changed, and shows it by ID, so it is always the latest version. */
function ArtifactToolCall({ status, result, variant }: { status: string; result: unknown; variant: "result" | "update" }) {
  if (status !== "complete") return <StatusCard tone="loading">Preparing artifact…</StatusCard>;
  const parsed = artifactToolResultSchema.safeParse(parseJson(result));
  if (!parsed.success) return <StatusCard tone="error">Unknown or invalid artifact.</StatusCard>;
  if (!parsed.data.ok) return <StatusCard>{parsed.data.missing ? "Artifact not ready yet." : parsed.data.error}</StatusCard>;
  const { id, revision } = parsed.data;
  return variant === "update" ? <UpdatedArtifact id={id} revision={revision} /> : <ArtifactInline id={id} />;
}

/** The artifact may have been shown as finished before this call started a new build: look again. */
function UpdatedArtifact({ id, revision }: { id: string; revision: number }) {
  const client = useArtifactClient();
  useEffect(() => client.refresh(id), [client, id]);
  return <ArtifactUpdateNote id={id} revision={revision} />;
}

const legacyResult = z.object({ component: z.literal("poster"), props: posterSchema });

/** Posters in chats saved before artifacts were stored: the tool result held the whole poster. */
function LegacyPoster({ result }: { result: unknown }) {
  const parsed = legacyResult.safeParse(parseJson(result));
  return parsed.success ? <Poster {...parsed.data.props} /> : <StatusCard>Artifact not ready yet.</StatusCard>;
}

const anyParameters = z.object({});

function useToolRenderer(name: string, variant: "result" | "update") {
  useRenderTool({
    name,
    parameters: anyParameters,
    render: ({ status, result }) => <ArtifactToolCall status={status} result={result} variant={variant} />,
  });
}

function RecipeRenderer({ name }: { name: string }) {
  useToolRenderer(name, "result");
  return null;
}

/** Draws every artifact tool call. Needs an ArtifactProvider around the chat. Renders nothing itself. */
export function ArtifactToolRenderers() {
  useToolRenderer(UPDATE_ARTIFACT_TOOL, "update");
  useRenderTool({
    name: "create_artifact",
    parameters: anyParameters,
    render: ({ result }) => <LegacyPoster result={result} />,
  });
  return recipeNames.map((name) => <RecipeRenderer key={name} name={createToolName(name)} />);
}
