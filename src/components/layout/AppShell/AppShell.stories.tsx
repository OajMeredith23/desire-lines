import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { Button } from "@/components/ui/Button";
import { AppShell } from "./AppShell";

const meta = {
  title: "Layout/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
  args: {
    actions: <Button size="sm">Settings</Button>,
    panel: <p>Panel content</p>,
    children: <div className="grid h-full place-items-center bg-surface-sunken">Map</div>,
    panelOpen: true,
    onPanelOpenChange: fn(),
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** Only differs on narrow screens. */
export const PanelHidden: Story = { args: { panelOpen: false } };
/** For a task that needs the whole window. The map stays as it was behind it. */
export const WithScreen: Story = { args: { screen: <p className="p-4">Screen</p> } };
