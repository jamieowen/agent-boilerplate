import tailwindcss from "@tailwindcss/vite";
import { defineMain } from "@storybook/react-vite/node";

// Stories live next to the components in packages/ui; this app only hosts them.
export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../../../packages/ui/src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-themes", "@storybook/addon-a11y"],
  viteFinal: (config) => ({ ...config, plugins: [...(config.plugins ?? []), tailwindcss()] }),
});
