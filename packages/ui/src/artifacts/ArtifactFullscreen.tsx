"use client";

import { useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@repo/ui/components/ui/dialog";
import { useArtifactViewer } from "./ArtifactProvider";
import { ArtifactFrame } from "./ArtifactFrame";

/** The artifact open over the whole window. ArtifactProvider renders it. */
export function ArtifactFullscreen() {
  const { opened, close } = useArtifactViewer();
  const id = opened?.mode === "fullscreen" ? opened.id : undefined;
  // There is no DialogTrigger to give focus back to, so remember what had it.
  const returnFocusTo = useRef<Element | null>(null);
  return (
    <Dialog open={id !== undefined} onOpenChange={(open) => !open && close()}>
      <DialogContent
        showCloseButton={false}
        className="block h-dvh w-screen max-w-none rounded-none border-0 p-0 sm:max-w-none"
        onOpenAutoFocus={() => {
          returnFocusTo.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (returnFocusTo.current instanceof HTMLElement) returnFocusTo.current.focus();
        }}
      >
        <DialogTitle className="sr-only">Artifact, full screen</DialogTitle>
        <DialogDescription className="sr-only">Press Escape to return to the chat.</DialogDescription>
        {id && <ArtifactFrame key={id} id={id} mode="fullscreen" />}
      </DialogContent>
    </Dialog>
  );
}
