"use client";

import { useCallback, useEffect, useState } from "react";

const PARAM = "thread";

/** The open chat's thread ID, kept in the URL (?thread=…) so a reload reopens it. */
export function useThreadId() {
  const [threadId, setThreadIdState] = useState<string>();

  const setThreadId = useCallback((id: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, id);
    window.history.replaceState(null, "", url);
    setThreadIdState(id);
  }, []);

  const newThread = useCallback(() => setThreadId(crypto.randomUUID()), [setThreadId]);

  // Read on mount only: the ID must not be generated during server rendering.
  useEffect(() => {
    const fromUrl = new URL(window.location.href).searchParams.get(PARAM);
    if (fromUrl) setThreadIdState(fromUrl);
    else newThread();
  }, [newThread]);

  return { threadId, setThreadId, newThread };
}
