import { artifactSnapshotSchema } from "@repo/schemas";
import type { ArtifactClient, ArtifactState } from "@repo/ui/artifacts";

const POLL_MS = 1000;
const LOADING: ArtifactState = { status: "loading" };

interface Entry {
  state: ArtifactState;
  listeners: Set<() => void>;
  timer?: ReturnType<typeof setTimeout>;
  /** Counts requests, so a slow answer never replaces a newer one. */
  request: number;
}

/**
 * Reads one chat's artifacts from /api/artifacts, asking again every second while one is being
 * built. Polling, not agent state, because the agent's run ends before a background job does.
 * To push updates instead, replace `load` with an event stream; the UI won't change.
 */
export function createArtifactClient(threadId: string): ArtifactClient {
  const base = `/api/artifacts/${encodeURIComponent(threadId)}`;
  const entries = new Map<string, Entry>();

  const entryFor = (id: string) => {
    let entry = entries.get(id);
    if (!entry) entries.set(id, (entry = { state: LOADING, listeners: new Set(), request: 0 }));
    return entry;
  };

  const load = async (id: string) => {
    const entry = entryFor(id);
    clearTimeout(entry.timer);
    const request = ++entry.request;
    let next: ArtifactState | undefined;
    try {
      const response = await fetch(`${base}/${encodeURIComponent(id)}`, { cache: "no-store" });
      if (response.status === 404) next = { status: "missing" };
      else if (response.ok) next = { status: "found", snapshot: artifactSnapshotSchema.parse(await response.json()) };
    } catch (error) {
      console.error(`Could not load artifact ${id}`, error);
    }
    if (request !== entry.request) return;
    if (next) {
      entry.state = next;
      for (const listener of entry.listeners) listener();
    }
    // No answer means the server or network is down for now, so keep trying.
    const unsettled = !next || (next.status === "found" && next.snapshot.record.status === "creating");
    if (unsettled && entry.listeners.size > 0) entry.timer = setTimeout(() => void load(id), POLL_MS);
  };

  return {
    getState: (id) => entries.get(id)?.state ?? LOADING,
    subscribe(id, onChange) {
      const entry = entryFor(id);
      entry.listeners.add(onChange);
      if (entry.listeners.size === 1) void load(id);
      return () => {
        entry.listeners.delete(onChange);
        if (entry.listeners.size === 0) clearTimeout(entry.timer);
      };
    },
    refresh: (id) => void load(id),
    fileUrl: (id, path) => `${base}/${encodeURIComponent(id)}/files/${path.split("/").map(encodeURIComponent).join("/")}`,
  };
}
