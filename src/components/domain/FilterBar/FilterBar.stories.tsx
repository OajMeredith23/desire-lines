import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import { NO_FILTERS } from "@/domain/filterRoutes";
import { FilterBar } from "./FilterBar";

const meta = {
  title: "Domain/FilterBar",
  component: FilterBar,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { value: NO_FILTERS, longest: 112_400, onValueChange: fn() },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoFilters: Story = {};
export const Active: Story = {
  args: {
    value: { days: { from: "2026-01-01" }, distance: [5_000, 40_000], tags: ["race"] },
  },
};
export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <FilterBar {...args} value={value} onValueChange={setValue} />;
  },
};
