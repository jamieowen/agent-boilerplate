import { cva } from "class-variance-authority";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@repo/ui/components/ui/button";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
} from "@repo/ui/components/ui/sidebar";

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

export const sessionTimeVariants = cva("text-xs tabular-nums", {
  variants: {
    tone: { default: "text-muted-foreground", active: "text-sidebar-accent-foreground/70" },
  },
  defaultVariants: { tone: "default" },
});

function formatTime(ms: number) {
  const date = new Date(ms);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/**
 * The saved-chats part of the sidebar. Render it inside shadcn's `Sidebar` (and so inside
 * `SidebarProvider`). Presentational: the app supplies data and actions.
 */
export function SessionList({ sessions, activeId, loading, onSelect, onNew, onDelete }: SessionListProps) {
  return (
    <>
      <SidebarHeader>
        <Button variant="outline" className="w-full justify-start" onClick={onNew}>
          <Plus aria-hidden />
          New chat
        </Button>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Chats</SidebarGroupLabel>
          <SidebarGroupContent>
            <nav aria-label="Chats">
              {loading && sessions.length === 0 ? (
                <SidebarMenu aria-busy="true">
                  {["80%", "60%", "70%"].map((width) => (
                    <SidebarMenuItem key={width}>
                      <SidebarMenuSkeleton width={width} />
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              ) : sessions.length === 0 ? (
                <p className="px-2 py-1.5 text-sm text-muted-foreground">No saved chats yet.</p>
              ) : (
                <SidebarMenu>
                  {sessions.map((session) => {
                    const active = session.id === activeId;
                    return (
                      <SidebarMenuItem key={session.id}>
                        <SidebarMenuButton
                          isActive={active}
                          aria-current={active ? "page" : undefined}
                          className="h-auto flex-col items-start gap-0.5 py-2"
                          onClick={() => onSelect?.(session.id)}
                        >
                          <span className="w-full truncate">{session.title}</span>
                          <span className={sessionTimeVariants({ tone: active ? "active" : "default" })}>
                            {formatTime(session.updatedAt)}
                          </span>
                        </SidebarMenuButton>
                        {onDelete && (
                          <SidebarMenuAction
                            showOnHover
                            aria-label={`Delete ${session.title}`}
                            className="top-2.5"
                            onClick={() => onDelete(session.id)}
                          >
                            <Trash2 aria-hidden />
                          </SidebarMenuAction>
                        )}
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
