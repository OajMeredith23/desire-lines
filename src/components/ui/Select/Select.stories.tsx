import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import { Select } from "./Select";

const meta = {
  title: "UI/Select",
  component: Select,
  args: {
    label: "Units",
    value: "metric",
    options: [
      { value: "metric", label: "Kilometres" },
      { value: "imperial", label: "Miles" },
    ],
    onValueChange: fn(),
    className: "w-56",
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState("metric");
    return <Select {...args} value={value} onValueChange={setValue} />;
  },
};
