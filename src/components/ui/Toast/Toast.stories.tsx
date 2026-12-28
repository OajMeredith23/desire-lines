import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { ToastProvider, useToast, type ToastMessage } from "./Toast";

function Demo(message: ToastMessage) {
  const showToast = useToast();
  return <Button onClick={() => showToast(message)}>Show toast</Button>;
}

const meta = {
  title: "UI/Toast",
  component: Demo,
  decorators: [
    (Story) => (
      <ToastProvider>
        <Story />
      </ToastProvider>
    ),
  ],
} satisfies Meta<typeof Demo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: {
    tone: "success",
    title: "Import finished",
    description: "24 activities added.",
  },
};
export const Failure: Story = {
  args: { tone: "error", title: "Import failed", description: "Strava did not respond." },
};
export const Information: Story = { args: { title: "Import started" } };
