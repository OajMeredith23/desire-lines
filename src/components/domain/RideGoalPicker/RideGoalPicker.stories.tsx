import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { DEFAULT_GOAL, goalOf } from "@/domain/rideGoal";
import { RideGoalPicker } from "./RideGoalPicker";

const meta = {
  title: "Domain/RideGoalPicker",
  component: RideGoalPicker,
  args: { value: DEFAULT_GOAL, onValueChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <RideGoalPicker {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof RideGoalPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Time: Story = {};
export const Distance: Story = { args: { value: goalOf("distance", 50_000) } };
/** Between two quick choices, so none is selected. */
export const InBetween: Story = { args: { value: goalOf("time", 4500) } };
export const OrMore: Story = { args: { value: goalOf("time", 14_400) } };
