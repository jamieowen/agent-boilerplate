"use client";

import { Maximize2, PanelRight, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@repo/ui/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/components/ui/tabs";
import { StatusCard } from "../cards";
import { useArtifact, useArtifactClient, useArtifactViewer } from "./ArtifactProvider";
import { BuildProgress } from "./BuildProgress";
import { resolveView } from "./types";
import type { OpenMode } from "./view";

export interface ArtifactFrameProps {
  id: string;
  mode: OpenMode;
}

/** An opened artifact: a toolbar over its preview. Shared by the split panel and full screen. */
export function ArtifactFrame({ id, mode }: ArtifactFrameProps) {
  const client = useArtifactClient();
  const { open, close } = useArtifactViewer();
  const state = useArtifact(id);
  const [tab, setTab] = useState("preview");

  const snapshot = state.status === "found" ? state.snapshot : undefined;
  const record = snapshot?.record;
  const { view, data } = record ? resolveView(record) : {};
  const title = record?.title ?? "Artifact";
  const Preview = view?.Preview;
  const Code = data === undefined ? undefined : view?.Code;

  return (
    <Tabs value={Code ? tab : "preview"} onValueChange={setTab} className="h-full min-h-0 gap-0">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
        <h2 className="min-w-0 truncate text-sm font-semibold">{title}</h2>
        {record && record.revision > 0 && <span className="shrink-0 text-xs text-muted-foreground">Version {record.revision}</span>}
        <div className="ml-auto flex shrink-0 items-center gap-1">
          {Code && (
            <TabsList className="mr-1">
              <TabsTrigger value="preview">Preview</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
            </TabsList>
          )}
          {mode === "split" && view?.opensIn.includes("fullscreen") && (
            <Button variant="ghost" size="icon" className="size-8" aria-label="Full screen" onClick={() => open(id, "fullscreen")}>
              <Maximize2 aria-hidden />
            </Button>
          )}
          {mode === "fullscreen" && view?.opensIn.includes("split") && (
            <Button variant="ghost" size="icon" className="hidden size-8 lg:inline-flex" aria-label="Show beside the chat" onClick={() => open(id, "split")}>
              <PanelRight aria-hidden />
            </Button>
          )}
          <Button variant="ghost" size="icon" className="size-8" aria-label="Close artifact" onClick={close}>
            <X aria-hidden />
          </Button>
        </div>
      </div>

      {record?.status === "creating" && (
        <BuildProgress title={title} job={snapshot?.job} updating={data !== undefined} className="max-w-none shrink-0 rounded-none border-0 border-b" />
      )}
      {record?.status === "failed" && (
        <div className="shrink-0 p-3">
          <StatusCard tone="error">
            {data === undefined ? "This couldn't be created." : "The last change didn't work, so this is the version before it."} {record.error}
          </StatusCard>
        </div>
      )}
      {state.status === "missing" && <StatusCard className="m-3 w-auto">This artifact is no longer available.</StatusCard>}

      {Preview && data !== undefined && (
        <>
          {/* Kept mounted, so an app doesn't restart when you look at its code. */}
          <TabsContent value="preview" forceMount tabIndex={0} className="min-h-0 overflow-auto data-[state=inactive]:hidden">
            <Preview data={data} title={title} mode={mode} fileUrl={(path) => client.fileUrl(id, path)} />
          </TabsContent>
          {Code && (
            <TabsContent value="code" className="min-h-0">
              <Code data={data} />
            </TabsContent>
          )}
        </>
      )}
    </Tabs>
  );
}
