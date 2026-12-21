"use client";

import type { SessionListItem } from "@repo/ui/sessions";
import { useCallback, useEffect, useState } from "react";

/** Saved chats from /api/sessions (ADK's session service), with refresh and delete. */
export function useSessions() {
  const [sessions, setSessions] = useState<SessionListItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/sessions", { cache: "no-store" });
      if (res.ok) setSessions(((await res.json()) as { sessions: SessionListItem[] }).sessions);
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(
    async (id: string) => {
      setSessions((list) => list.filter((s) => s.id !== id));
      await fetch(`/api/sessions/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refresh();
    },
    [refresh],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { sessions, loading, refresh, remove };
}
