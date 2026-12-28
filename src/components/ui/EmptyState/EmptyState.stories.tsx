import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Route } from "lucide-react";
import { Button } from "../Button";
import { EmptyState } from "./EmptyState";

const meta = {
  title: "UI/EmptyState",
  component: EmptyState,
  args: {
    icon: <Route />,
    title: "No routes match",
    description: "Try a longer time period or fewer tags.",
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAction: Story = { args: { action: <Button>Clear filters</Button> } };
