import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { MapLegend } from "./MapLegend";

const meta = {
  title: "Map/MapLegend",
  component: MapLegend,
} satisfies Meta<typeof MapLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
