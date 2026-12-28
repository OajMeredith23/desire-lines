import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Dialog } from "./Dialog";

const meta = {
  title: "UI/Dialog",
  component: Dialog,
  args: {
    trigger: <Button>Disconnect</Button>,
    title: "Disconnect Strava?",
    description: "Your routes will disappear from the map. Nothing changes on Strava.",
    footer: <Button variant="danger">Disconnect</Button>,
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { defaultOpen: true } };
