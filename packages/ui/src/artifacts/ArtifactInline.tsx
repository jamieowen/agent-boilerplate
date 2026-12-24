"use client";

import { Maximize2, PanelRight } from "lucide-react";
import { useEffect } from "react";
import type { ArtifactSnapshot } from "@repo/schemas";
import { Button } from "@repo/ui/components/ui/button";
import { StatusCard } from "../cards";
import { useArtifact, useArtifactClient, useArtifactViewer } from "./ArtifactProvider";
import { BuildProgress } from "./BuildProgress";
import { resolveView } from "./types";

/** An artifact in the message flow: progress, then its preview and buttons to open it larger. */
export function ArtifactInline({ id }: { id: string }) {
  const state = useArtifact(id);
  if (state.status === "loading") return <StatusCard tone="loading">Loading artifact…</StatusCard>;
  if (state.status === "missing") return <StatusCard>This artifact is no longer available.</StatusCard>;
  return <Loaded {...state.snapshot} />;
}

function Loaded({ record, job, ageMs }: ArtifactSnapshot) {
  const client = useArtifactClient();
  const { opened, open, openIfNew } = useArtifactViewer();
  const { view, data } = resolveView(record);
  const { id, title, status } = record;

  // Artifacts meant for a larger view open by themselves, but only when made in this visit.
  const wanted = record.defaultMode ?? view.defaultMode;
  const autoOpen = wanted !== "inline" && view.opensIn.includes(wanted) ? wanted : undefined;
  useEffect(() => {
    if (autoOpen) openIfNew(id, autoOpen, ageMs);
  }, [autoOpen, id, ageMs, openIfNew]);

  if (data === undefined) {
    if (status === "creating") return <BuildProgress title={title} job={job} className="my-2" />;
    return (
      <StatusCard tone="error" className="my-2">
        {status === "failed" ? `Couldn't create "${title}". ${record.error ?? ""}` : `"${title}" can't be displayed.`}
      </StatusCard>
    );
  }

  const { Preview } = view;
  return (
    <div className="my-2 flex w-full max-w-xl flex-col items-start gap-2">
      <div className="w-full">
        <Preview data={data} title={title} mode="inline" fileUrl={(path) => client.fileUrl(id, path)} />
      </div>
      <div className="flex gap-1">
        {view.opensIn.includes("split") && (
          <Button
            variant="ghost"
            size="sm"
            className="hidden lg:inline-flex"
            aria-label={`Open ${title} beside the chat`}
            aria-pressed={opened?.id === id && opened.mode === "split"}
            onClick={() => open(id, "split")}
          >
            <PanelRight aria-hidden /> Open
          </Button>
        )}
        {view.opensIn.includes("fullscreen") && (
          <Button variant="ghost" size="sm" aria-label={`Open ${title} full screen`} onClick={() => open(id, "fullscreen")}>
            <Maximize2 aria-hidden /> Full screen
          </Button>
        )}
      </div>
    </div>
  );
}
