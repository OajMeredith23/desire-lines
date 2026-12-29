import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { CloudSun } from "lucide-react";
import { fn } from "storybook/test";
import { Disclosure } from "./Disclosure";

const meta = {
  title: "UI/Disclosure",
  component: Disclosure,
  args: {
    title: "Forecast",
    icon: <CloudSun />,
    open: false,
    onOpenChange: fn(),
    children: <p>Dry until the evening.</p>,
    className: "w-80",
  },
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    return <Disclosure {...args} open={open} onOpenChange={setOpen} />;
  },
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { open: true } };
