import type { Meta, StoryObj } from "@storybook/react-vite";
import { StLoaderBoxes } from "./loader-boxes";

const meta = {
  title: "Loaders/StLoaderBoxes",
  component: StLoaderBoxes,
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] }, decorative: { control: "boolean" } },
} satisfies Meta<typeof StLoaderBoxes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Grande: Story = {};
export const Medio: Story = { args: { size: "md" } };
export const Pequeno: Story = { args: { size: "sm" } };
export const RotuloCustomizado: Story = { args: { label: "Gerando relatório..." } };
export const Decorativo: Story = { args: { decorative: true } };
