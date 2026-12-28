import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Textarea } from "./Textarea";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  args: { label: "Note", className: "w-72" },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: "A line or two" } };
export const Filled: Story = { args: { defaultValue: "Great café at halfway" } };
export const Disabled: Story = { args: { disabled: true } };
