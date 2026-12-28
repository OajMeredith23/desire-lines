import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Sheet } from "./Sheet";

const meta = {
  title: "UI/Sheet",
  component: Sheet,
  args: {
    trigger: <Button>Settings</Button>,
    title: "Settings",
    children: <p className="text-sm">Longer content goes here.</p>,
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Right: Story = { args: { defaultOpen: true } };
export const Bottom: Story = { args: { defaultOpen: true, side: "bottom" } };
