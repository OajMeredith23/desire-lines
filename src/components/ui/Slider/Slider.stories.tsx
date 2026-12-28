import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import { Slider } from "./Slider";

const meta = {
  title: "UI/Slider",
  component: Slider,
  args: {
    label: "Distance",
    min: 0,
    max: 100,
    value: [10, 60],
    formatValue: (value) => `${value} km`,
    onValueChange: fn(),
    className: "w-72",
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <Slider {...args} value={value} onValueChange={setValue} />;
  },
};
