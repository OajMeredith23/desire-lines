import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import type { DayRange } from "@/lib/day";
import { DatePicker } from "./DatePicker";

const meta = {
  title: "UI/DatePicker",
  component: DatePicker,
  args: { label: "Dates", value: {}, onValueChange: fn() },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithRange: Story = {
  args: { value: { from: "2026-05-04", to: "2026-05-17" } },
};
/** Pick a first and last day, or use the shortcut. */
export const Interactive: Story = {
  args: {
    presets: [
      { label: "May 2026", range: () => ({ from: "2026-05-01", to: "2026-05-31" }) },
    ],
  },
  render: function Render(args) {
    const [value, setValue] = useState<DayRange>({
      from: "2026-05-04",
      to: "2026-05-17",
    });
    return <DatePicker {...args} value={value} onValueChange={setValue} />;
  },
};
