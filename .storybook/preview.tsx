import type { Preview } from "@storybook/nextjs-vite";
import { useEffect } from "react";
import "@fontsource-variable/geist";
import "../src/app/globals.css";

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "light" },
  decorators: [
    function WithTheme(Story, { globals }) {
      const theme = String(globals.theme);
      useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return <Story />;
    },
  ],
  parameters: {
    layout: "centered",
    controls: { matchers: { date: /Date$/i } },
    options: {
      storySort: {
        order: ["Foundations", ["Principles"], "UI", "Domain", "Map", "Layout"],
      },
    },
  },
};

export default preview;
