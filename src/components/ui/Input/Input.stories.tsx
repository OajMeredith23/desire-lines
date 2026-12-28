import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "./Input";

const meta = {
  title: "UI/Input",
  component: Input,
  args: { label: "Route name", className: "w-72" },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithHint: Story = { args: { hint: "Shown only to you." } };
export const WithError: Story = { args: { error: "Enter a name for this route." } };
export const HiddenLabel: Story = {
  args: { hideLabel: true, placeholder: "Route name" },
};
export const Disabled: Story = {
  args: { disabled: true, value: "Canal to work", readOnly: true },
};
