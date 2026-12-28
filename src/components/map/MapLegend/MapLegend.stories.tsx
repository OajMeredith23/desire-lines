import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SPORTS } from "@/domain/types";
import { MapLegend } from "./MapLegend";

const meta = {
  title: "Map/MapLegend",
  component: MapLegend,
  args: { sports: SPORTS },
} satisfies Meta<typeof MapLegend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllSports: Story = {};
export const RidesOnly: Story = { args: { sports: ["ride"] } };
