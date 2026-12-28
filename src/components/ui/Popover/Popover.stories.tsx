import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Popover } from "./Popover";

const meta = {
  title: "UI/Popover",
  component: Popover,
  args: {
    label: "About distance",
    trigger: <Button>About distance</Button>,
    children: <p className="max-w-56 text-sm">Distance is what your device recorded.</p>,
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
