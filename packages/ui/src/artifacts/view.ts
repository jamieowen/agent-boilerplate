import type { ComponentType } from "react";
import type { ArtifactData, ArtifactMode, ArtifactType } from "@repo/schemas";

export type OpenMode = Exclude<ArtifactMode, "inline">;

export interface ArtifactPreviewProps<T extends ArtifactType> {
  data: ArtifactData[T];
  title: string;
  mode: ArtifactMode;
  /** URL of a file the artifact's data names. */
  fileUrl: (path: string) => string;
}

/** How one artifact type is displayed. */
export interface ArtifactView<T extends ArtifactType> {
  /** Ways to open it larger, besides the inline preview every type has. */
  opensIn: OpenMode[];
  /** Used unless the recipe says otherwise. "inline" means it stays in the message until opened. */
  defaultMode: ArtifactMode;
  /** Inline it sets its own size; otherwise it gets a full-height, scrolling area. */
  Preview: ComponentType<ArtifactPreviewProps<T>>;
  /** Adds a Code tab when open. */
  Code?: ComponentType<{ data: ArtifactData[T] }>;
}

export function defineArtifactView<T extends ArtifactType>(_type: T, view: ArtifactView<T>) {
  return view;
}
