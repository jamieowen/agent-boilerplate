export interface SessionListItem {
  id: string;
  title: string;
  /** Milliseconds since the epoch. */
  updatedAt: number;
}

export interface SessionListProps {
  sessions: SessionListItem[];
  activeId?: string;
  loading?: boolean;
  onSelect?: (id: string) => void;
  onNew?: () => void;
  onDelete?: (id: string) => void;
}

function formatTime(ms: number) {
  const date = new Date(ms);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** Sidebar list of saved chats. Presentational: the app supplies data and actions. */
export function SessionList({ sessions, activeId, loading, onSelect, onNew, onDelete }: SessionListProps) {
  return (
    <nav className="session-list" aria-label="Chats">
      <button type="button" className="session-list-new" onClick={onNew}>
        New chat
      </button>
      {loading && sessions.length === 0 ? (
        <p className="session-list-empty">Loading…</p>
      ) : sessions.length === 0 ? (
        <p className="session-list-empty">No saved chats yet.</p>
      ) : (
        <ul>
          {sessions.map((session) => (
            <li key={session.id} className={session.id === activeId ? "active" : undefined}>
              <button
                type="button"
                className="session-list-item"
                aria-current={session.id === activeId ? "true" : undefined}
                onClick={() => onSelect?.(session.id)}
              >
                <span className="session-list-title">{session.title}</span>
                <span className="session-list-time">{formatTime(session.updatedAt)}</span>
              </button>
              {onDelete && (
                <button
                  type="button"
                  className="session-list-delete"
                  aria-label={`Delete ${session.title}`}
                  onClick={() => onDelete(session.id)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
