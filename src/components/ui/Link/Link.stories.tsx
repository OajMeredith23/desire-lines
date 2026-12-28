import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Link } from "./Link";

const meta = {
  title: "UI/Link",
  component: Link,
  args: { href: "/", children: "All routes" },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Internal: Story = {};
export const External: Story = {
  args: { href: "https://example.com", external: true, children: "Read more" },
};
