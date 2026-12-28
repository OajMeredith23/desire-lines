import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { DateRangeFilter } from "./DateRangeFilter";

const meta = {
  title: "Domain/DateRangeFilter",
  component: DateRangeFilter,
  args: { value: {}, onValueChange: fn() },
} satisfies Meta<typeof DateRangeFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AnyTime: Story = {};
export const WithRange: Story = {
  args: { value: { from: "2026-01-01", to: "2026-06-08" } },
};
