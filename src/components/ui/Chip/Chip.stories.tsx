import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { useState } from "react";
import { Chip } from "./Chip";

const meta = {
  title: "UI/Chip",
  component: Chip,
  args: { children: "Race", selected: false, onSelectedChange: fn() },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unselected: Story = {};
export const Selected: Story = { args: { selected: true } };
export const Disabled: Story = { args: { disabled: true } };
/** Press to toggle. */
export const Interactive: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState(false);
    return <Chip {...args} selected={selected} onSelectedChange={setSelected} />;
  },
};
