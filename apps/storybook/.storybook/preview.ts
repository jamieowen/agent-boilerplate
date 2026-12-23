import { withThemeByClassName } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
// Same order as the app: CopilotKit first, so the theme file can override its tokens.
import "@copilotkit/react-core/v2/styles.css";
import "@repo/ui/globals.css";

const preview: Preview = {
  parameters: {
    layout: "centered",
    // The accessibility panel runs axe on every story; violations show as failures.
    a11y: { test: "error" },
  },
  decorators: [
    // Toolbar switch: toggles the same `.dark` class on <html> that next-themes sets in the app.
    withThemeByClassName({ themes: { light: "", dark: "dark" }, defaultTheme: "light", parentSelector: "html" }),
  ],
};

export default preview;
