"use client";

import { useArtifactViewer } from "./ArtifactProvider";
import { ArtifactFrame } from "./ArtifactFrame";

/** The artifact open beside the chat. Give it to AppShell's `panel` while `opened.mode` is "split". */
export function ArtifactPanel() {
  const { opened } = useArtifactViewer();
  if (opened?.mode !== "split") return null;
  return <ArtifactFrame key={opened.id} id={opened.id} mode="split" />;
}
