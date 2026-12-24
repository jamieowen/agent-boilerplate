"use client";

import { StatusCard } from "../cards";
import { useArtifact } from "./ArtifactProvider";
import { BuildProgress } from "./BuildProgress";

/** A message that changed an earlier artifact: that build's progress, then one line. */
export function ArtifactUpdateNote({ id, revision }: { id: string; revision: number }) {
  const state = useArtifact(id);
  if (state.status === "loading") return <StatusCard tone="loading">Loading artifact…</StatusCard>;
  if (state.status === "missing") return <StatusCard>This artifact is no longer available.</StatusCard>;
  const { record, job } = state.snapshot;
  if (record.revision >= revision) return <StatusCard>{`${record.title} updated to version ${revision}.`}</StatusCard>;
  if (record.status === "failed") return <StatusCard tone="error">{`Couldn't update ${record.title}. ${record.error ?? ""}`}</StatusCard>;
  return <BuildProgress title={record.title} job={job} updating className="my-2" />;
}
