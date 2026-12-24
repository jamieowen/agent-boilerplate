import { AppWindow } from "lucide-react";
import { useState } from "react";
import type { ArtifactData } from "@repo/schemas";
import { cn } from "@repo/ui/lib/utils";
import { defineArtifactView } from "../view";

type SandboxApp = ArtifactData["sandbox-app"];

/** The app itself. No allow-same-origin, so its code can't reach this page, its storage or cookies. */
function AppFrame({ preview, title }: { preview: SandboxApp["preview"]; title: string }) {
  const source = preview.kind === "html" ? { srcDoc: preview.html } : { src: preview.url };
  return <iframe {...source} title={title} sandbox="allow-scripts" referrerPolicy="no-referrer" className="block size-full border-0 bg-white" />;
}

function CodeBrowser({ data }: { data: SandboxApp }) {
  const [selected, setSelected] = useState(data.files[0]?.path);
  const file = data.files.find((f) => f.path === selected) ?? data.files[0];
  if (!file) return <p className="p-4 text-sm text-muted-foreground">No files.</p>;
  return (
    <div className="flex h-full min-h-0 flex-col sm:flex-row">
      <nav aria-label="Files" className="flex shrink-0 gap-1 overflow-x-auto border-b p-2 sm:w-40 sm:flex-col sm:border-r sm:border-b-0">
        {data.files.map(({ path }) => (
          <button
            key={path}
            type="button"
            aria-current={path === file.path ? "true" : undefined}
            onClick={() => setSelected(path)}
            className={cn(
              "truncate rounded-md px-2 py-1 text-left font-mono text-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
              path === file.path && "bg-accent font-medium",
            )}
          >
            {path}
          </button>
        ))}
      </nav>
      <pre tabIndex={0} aria-label={file.path} className="min-h-0 min-w-0 flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed">
        <code>{file.content}</code>
      </pre>
    </div>
  );
}

export const sandboxApp = defineArtifactView("sandbox-app", {
  opensIn: ["split", "fullscreen"],
  defaultMode: "split",
  Preview: ({ data, mode, title }) =>
    // One running app at a time: the message shows a card, not a second copy.
    mode === "inline" ? (
      <div className="flex items-center gap-3 rounded-lg border bg-card p-4">
        <AppWindow aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium">{title}</p>
          <p className="text-muted-foreground">Web app, {data.files.length} files</p>
        </div>
      </div>
    ) : (
      <AppFrame preview={data.preview} title={title} />
    ),
  Code: CodeBrowser,
});
