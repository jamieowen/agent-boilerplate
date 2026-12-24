"use client";

import { PanelRight } from "lucide-react";
import { Button } from "@repo/ui/components/ui/button";
import { Separator } from "@repo/ui/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@repo/ui/components/ui/sheet";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@repo/ui/components/ui/sidebar";
import { cn } from "@repo/ui/lib/utils";

export interface AppShellProps {
  title: string;
  /** Sidebar content, such as SessionList. */
  sidebar: React.ReactNode;
  /** Right-hand panel, such as DraftPanel: a column from 1280px, a slide-over below. */
  aside?: React.ReactNode;
  asideTitle?: string;
  /**
   * Content open beside the main area, such as ArtifactPanel, for windows from 1024px. While set it
   * takes the right-hand panel's place, which stays reachable from the header.
   */
  panel?: React.ReactNode;
  panelTitle?: string;
  /** Extra header controls, such as ThemeToggle. */
  actions?: React.ReactNode;
  /** The main area, usually the chat. It gets the full remaining height and must scroll itself. */
  children: React.ReactNode;
  defaultSidebarOpen?: boolean;
}

/**
 * The page frame: sidebar, header, main area and right panel. Fixed to the window (h-dvh) with
 * min-h-0 down the tree, so only the main area's own scroller moves and a chat input stays put.
 */
export function AppShell({ title, sidebar, aside, asideTitle = "Details", panel, panelTitle = "Artifact", actions, children, defaultSidebarOpen = true }: AppShellProps) {
  return (
    <SidebarProvider defaultOpen={defaultSidebarOpen} className="h-dvh min-h-0 overflow-hidden">
      <Sidebar>{sidebar}</Sidebar>
      <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger aria-label="Toggle chats" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <h1 className="truncate text-sm font-semibold">{title}</h1>
          <div className="ml-auto flex items-center gap-1">
            {aside && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className={cn(!panel && "xl:hidden")} aria-label={`Show ${asideTitle.toLowerCase()}`}>
                    <PanelRight aria-hidden />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <SheetHeader className="sr-only">
                    <SheetTitle>{asideTitle}</SheetTitle>
                    <SheetDescription>{asideTitle} panel</SheetDescription>
                  </SheetHeader>
                  {/* pr-8 keeps the panel's header clear of the sheet's close button. */}
                  <div className="pr-8">{aside}</div>
                </SheetContent>
              </Sheet>
            )}
            {actions}
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <div className="min-h-0 min-w-0 flex-1">{children}</div>
          {panel && (
            <section aria-label={panelTitle} className="hidden min-h-0 w-1/2 shrink-0 border-l lg:block xl:w-3/5">
              {panel}
            </section>
          )}
          {aside && !panel && <aside className="hidden w-72 shrink-0 overflow-y-auto border-l xl:block">{aside}</aside>}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
