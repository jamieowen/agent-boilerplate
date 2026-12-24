import { cn } from "@repo/ui/lib/utils";
import { defineArtifactView } from "../view";

export const media = defineArtifactView("media", {
  opensIn: ["fullscreen"],
  defaultMode: "inline",
  Preview: ({ data, mode, fileUrl }) => {
    const src = fileUrl(data.file);
    const inline = mode === "inline";
    const size = inline ? "max-h-96 w-auto max-w-full rounded-lg" : "max-h-full max-w-full object-contain";
    const [kind] = data.mimeType.split("/");
    return (
      <div className={cn(!inline && "flex h-full items-center justify-center p-4")}>
        {kind === "image" && <img src={src} alt={data.alt} className={size} />}
        {kind === "video" && <video src={src} aria-label={data.alt} controls playsInline className={size} />}
        {kind === "audio" && <audio src={src} aria-label={data.alt} controls className="w-full max-w-md" />}
      </div>
    );
  },
});
