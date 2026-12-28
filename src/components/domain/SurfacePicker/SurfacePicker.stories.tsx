import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { SurfacePicker } from "./SurfacePicker";

const meta = {
  title: "Domain/SurfacePicker",
  component: SurfacePicker,
  args: { value: null, onValueChange: fn() },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <SurfacePicker {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof SurfacePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unmarked: Story = {};
export const Marked: Story = { args: { value: "gravel" } };
/** For choosing what to show. */
export const Filter: Story = { args: { withAny: true } };
