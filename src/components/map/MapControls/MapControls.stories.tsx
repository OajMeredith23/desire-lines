import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { MapControls } from "./MapControls";

const meta = {
  title: "Map/MapControls",
  component: MapControls,
  args: { onZoomIn: fn(), onZoomOut: fn(), onShowAll: fn() },
} satisfies Meta<typeof MapControls>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
