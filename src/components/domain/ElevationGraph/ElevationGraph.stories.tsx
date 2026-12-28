import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ProfilePoint } from "@/domain/types";
import { ElevationGraph } from "./ElevationGraph";

/** Invented heights, a kilometre apart. */
const heights = (...values: number[]) =>
  values.map((height, km): ProfilePoint => [km * 1000, height]);

const meta = {
  title: "Domain/ElevationGraph",
  component: ElevationGraph,
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  args: {
    profile: heights(40, 45, 60, 130, 240, 330, 410, 380, 250, 140, 90, 60, 45, 40),
  },
} satisfies Meta<typeof ElevationGraph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneBigHill: Story = {};
export const UpsAndDowns: Story = {
  args: {
    profile: heights(60, 120, 70, 140, 90, 150, 80, 130, 60, 125, 75, 140, 65, 60),
  },
};
/** Fills only the bottom of the graph, so that it does not look like hills. */
export const Flat: Story = {
  args: { profile: heights(4, 8, 5, 9, 6, 10, 7, 5, 8, 4) },
};
export const Small: Story = { args: { size: "small" } };
