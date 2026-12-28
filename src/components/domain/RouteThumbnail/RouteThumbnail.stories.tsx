import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fixtureRoutes } from "@/fixtures/routes";
import { RouteThumbnail } from "./RouteThumbnail";

const named = (name: string) => fixtureRoutes.find((route) => route.name === name)!;

const meta = {
  title: "Domain/RouteThumbnail",
  component: RouteThumbnail,
  args: { geometry: named("Pentlands loop").geometry, className: "size-24" },
} satisfies Meta<typeof RouteThumbnail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loop: Story = {};
export const ThereAndBack: Story = {
  args: { geometry: named("Water of Leith").geometry },
};
