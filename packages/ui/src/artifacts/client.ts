import type { ArtifactSnapshot } from "@repo/schemas";

export type ArtifactState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "found"; snapshot: ArtifactSnapshot };

/**
 * Where the UI gets artifacts from: one client per chat. The app's reads its API
 * (apps/web/src/artifacts/client.ts); stories use fixed data.
 */
export interface ArtifactClient {
  /** The latest known state. Returns the same object until something changes. */
  getState(id: string): ArtifactState;
  /** Calls back on every change, and keeps the artifact up to date while anyone is subscribed. */
  subscribe(id: string, onChange: () => void): () => void;
  /** Looks again now, for example after the agent asked for an update. */
  refresh(id: string): void;
  fileUrl(id: string, path: string): string;
}
