import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@/components/ui/Button";
import { ConnectAccountCard } from "./ConnectAccountCard";

const meta = {
  title: "Domain/ConnectAccountCard",
  component: ConnectAccountCard,
  decorators: [
    (Story) => (
      <div className="w-md max-w-[90vw]">
        <Story />
      </div>
    ),
  ],
  args: {
    name: "Strava",
    description: "Import rides, runs, walks and hikes.",
    status: "available",
  },
} satisfies Meta<typeof ConnectAccountCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Stage 2 passes Strava's official button here. This one is a placeholder. */
export const Available: Story = { args: { action: <Button size="sm">Connect</Button> } };
export const Connected: Story = {
  args: {
    status: "connected",
    action: (
      <Button size="sm" variant="ghost">
        Disconnect
      </Button>
    ),
  },
};
export const ComingSoon: Story = {
  args: {
    name: "Komoot",
    description: "Import planned and completed tours.",
    status: "coming-soon",
  },
};
