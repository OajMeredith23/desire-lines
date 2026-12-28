import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Stat } from "./Stat";

const meta = {
  title: "Domain/Stat",
  component: Stat,
  decorators: [
    (Story) => (
      <dl>
        <Story />
      </dl>
    ),
  ],
  args: { label: "Distance", value: "42.2 km" },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
