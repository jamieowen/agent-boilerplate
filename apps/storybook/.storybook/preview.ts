import type { Preview } from "@storybook/react-vite";
// Same order as the app: CopilotKit first, so the theme file can override its tokens.
import "@copilotkit/react-core/v2/styles.css";
import "@repo/ui/globals.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
  },
};

export default preview;
