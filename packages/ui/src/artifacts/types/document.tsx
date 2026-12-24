import { CopilotChatAssistantMessage } from "@copilotkit/react-core/v2";
import { markdownComponents } from "@repo/ui/lib/markdown";
import { cn } from "@repo/ui/lib/utils";
import { defineArtifactView } from "../view";

export const document = defineArtifactView("document", {
  opensIn: ["split", "fullscreen"],
  defaultMode: "inline",
  Preview: ({ data, mode, title }) => {
    const inline = mode === "inline";
    return (
      <div
        className={cn(
          inline
            ? "max-h-72 overflow-hidden rounded-lg border p-5 [mask-image:linear-gradient(#000_70%,transparent)]"
            : "mx-auto max-w-2xl px-6 py-8",
        )}
      >
        <p className={cn("mb-4 font-semibold", inline ? "text-lg" : "text-2xl")}>{title}</p>
        {/* CopilotKit's stylesheet only applies inside this attribute. */}
        <div data-copilotkit>
          <CopilotChatAssistantMessage.MarkdownRenderer content={data.markdown} components={markdownComponents} />
        </div>
      </div>
    );
  },
});
