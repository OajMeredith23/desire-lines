import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { DistanceFilter } from "./DistanceFilter";

const meta = {
  title: "Domain/DistanceFilter",
  component: DistanceFilter,
  args: { value: null, longest: 112_400, onValueChange: fn() },
} satisfies Meta<typeof DistanceFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AnyDistance: Story = {};
export const WithRange: Story = { args: { value: [5_000, 40_000] } };
