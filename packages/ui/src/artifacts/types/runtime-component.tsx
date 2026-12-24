import type { ComponentType } from "react";
import { cn } from "@repo/ui/lib/utils";
import { runtimeComponents } from "../runtime-components";
import { defineArtifactView } from "../view";

export const runtimeComponent = defineArtifactView("runtime-component", {
  opensIn: ["split", "fullscreen"],
  defaultMode: "inline",
  Preview: ({ data, mode }) => {
    // The schema has already matched the props to the component; TypeScript can't follow that.
    const Component = runtimeComponents[data.component] as ComponentType<typeof data.props>;
    return (
      <div className={cn(mode !== "inline" && "flex min-h-full items-center justify-center p-6")}>
        <Component {...data.props} />
      </div>
    );
  },
});
