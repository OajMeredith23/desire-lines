import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SyncStatus } from "./SyncStatus";

const reply = (outcome: { added: number; problem?: string }) => () =>
  new Promise<typeof outcome>((resolve) => setTimeout(() => resolve(outcome), 1000));

const meta = {
  title: "Domain/SyncStatus",
  component: SyncStatus,
  decorators: [
    (Story) => (
      <div className="w-88">
        <Story />
      </div>
    ),
  ],
  args: { lastSync: "2026-06-08T09:41", onSync: reply({ added: 2 }) },
} satisfies Meta<typeof SyncStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Press Sync to see the result. */
export const Synced: Story = {};
export const NeverSynced: Story = { args: { lastSync: null } };
export const Problem: Story = {
  args: {
    onSync: reply({
      added: 0,
      problem: "Garmin did not accept the key. It may have expired.",
    }),
  },
};
