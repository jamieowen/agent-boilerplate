"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore } from "react";
import type { ArtifactClient, ArtifactState } from "./client";
import { ArtifactFullscreen } from "./ArtifactFullscreen";
import type { OpenMode } from "./view";

interface OpenArtifact {
  id: string;
  mode: OpenMode;
}

interface ArtifactContextValue {
  client: ArtifactClient;
  opened: OpenArtifact | undefined;
  open: (id: string, mode: OpenMode) => void;
  close: () => void;
  /** Opens an artifact made since this chat was opened, the first time it is seen. */
  openIfNew: (id: string, mode: OpenMode, ageMs: number) => void;
}

const ArtifactContext = createContext<ArtifactContextValue | null>(null);

function useArtifactContext() {
  const value = useContext(ArtifactContext);
  if (!value) throw new Error("Artifacts need an ArtifactProvider");
  return value;
}

// Tailwind's `lg`: below this there is no room beside the chat.
const WIDE = "(min-width: 1024px)";

function useIsWide() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

export interface ArtifactProviderProps {
  /** One per chat. A new client closes whatever was open. */
  client: ArtifactClient;
  /** For stories: what is open at first. */
  defaultOpened?: OpenArtifact;
  children: React.ReactNode;
}

/** Holds the chat's artifact client and which artifact is open. Draws the full-screen view itself. */
export function ArtifactProvider({ client, defaultOpened, children }: ArtifactProviderProps) {
  const [state, setState] = useState<{ client: ArtifactClient; opened?: OpenArtifact }>({ client, opened: defaultOpened });
  const isWide = useIsWide();
  const visit = useMemo(() => ({ client, startedAt: performance.now(), autoOpened: new Set<string>() }), [client]);

  // What was open in another chat stays closed here.
  const requested = state.client === client ? state.opened : undefined;
  const mode = requested?.mode === "split" && !isWide ? "fullscreen" : requested?.mode;

  const open = useCallback((id: string, mode: OpenMode) => setState({ client, opened: { id, mode } }), [client]);
  const close = useCallback(() => setState({ client }), [client]);
  const openIfNew = useCallback(
    (id: string, mode: OpenMode, ageMs: number) => {
      if (visit.autoOpened.has(id) || ageMs > performance.now() - visit.startedAt) return;
      visit.autoOpened.add(id);
      open(id, mode);
    },
    [open, visit],
  );

  const id = requested?.id;
  const value = useMemo(
    () => ({ client, opened: id && mode ? { id, mode } : undefined, open, close, openIfNew }),
    [client, id, mode, open, close, openIfNew],
  );
  return (
    <ArtifactContext.Provider value={value}>
      {children}
      <ArtifactFullscreen />
    </ArtifactContext.Provider>
  );
}

/** The current state of one artifact, kept up to date while mounted. */
export function useArtifact(id: string): ArtifactState {
  const { client } = useArtifactContext();
  const subscribe = useCallback((onChange: () => void) => client.subscribe(id, onChange), [client, id]);
  const getState = () => client.getState(id);
  return useSyncExternalStore(subscribe, getState, getState);
}

/** What is open and where, with controls to change it. */
export function useArtifactViewer() {
  const { opened, open, close, openIfNew } = useArtifactContext();
  return { opened, open, close, openIfNew };
}

export function useArtifactClient() {
  return useArtifactContext().client;
}
