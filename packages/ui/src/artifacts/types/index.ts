import { type ArtifactRecord, type ArtifactType, artifactTypes } from "@repo/schemas";
import type { ArtifactView } from "../view";
import { document } from "./document";
import { media } from "./media";
import { runtimeComponent } from "./runtime-component";
import { sandboxApp } from "./sandbox-app";

/** The view for every artifact type. A type in @repo/schemas without one here is a type error. */
export const artifactViews = {
  media,
  "runtime-component": runtimeComponent,
  document,
  "sandbox-app": sandboxApp,
} satisfies { [K in ArtifactType]: ArtifactView<K> };

/** The view for a record, and its data once checked. `data` is undefined if missing or invalid. */
export function resolveView(record: ArtifactRecord) {
  // Which type it is can't be known here, so data and view are matched by the shared key instead.
  const view = artifactViews[record.type] as unknown as ArtifactView<ArtifactType>;
  const parsed = artifactTypes[record.type].safeParse(record.data);
  return { view, data: parsed.success ? parsed.data : undefined };
}
