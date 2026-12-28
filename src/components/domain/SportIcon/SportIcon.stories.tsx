import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SportIcon } from "./SportIcon";

const meta = {
  title: "Domain/SportIcon",
  component: SportIcon,
  args: { sport: "ride" },
} satisfies Meta<typeof SportIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ride: Story = {};
export const Run: Story = { args: { sport: "run" } };
export const Walk: Story = { args: { sport: "walk" } };
export const Hike: Story = { args: { sport: "hike" } };
export const Other: Story = { args: { sport: "other" } };
