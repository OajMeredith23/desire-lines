import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Tabs } from "./Tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  args: {
    label: "Route details",
    className: "w-80",
    items: [
      { value: "activities", label: "Activities", content: <p>Six activities</p> },
      { value: "elevation", label: "Elevation", content: <p>38 m of climbing</p> },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
