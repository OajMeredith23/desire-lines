import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { TagFilter } from "./TagFilter";

const meta = {
  title: "Domain/TagFilter",
  component: TagFilter,
  args: { value: [], onValueChange: fn() },
} satisfies Meta<typeof TagFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NoneChosen: Story = {};
export const SomeChosen: Story = { args: { value: ["commute", "race"] } };
