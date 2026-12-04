import type { Meta, StoryObj } from "@storybook/react-vite";
import { StLoaderSquares } from "./loader-squares";

const meta = {
  title: "Loaders/StLoaderSquares",
  component: StLoaderSquares,
  argTypes: {
    variant: { control: "select", options: ["squares", "square-snake"] },
    size: { control: "select", options: ["sm", "md"] },
    decorative: { control: "boolean" },
  },
} satisfies Meta<typeof StLoaderSquares>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Quadrados: Story = {};
export const Cobrinha: Story = { args: { variant: "square-snake" } };
export const Pequeno: Story = { args: { size: "sm" } };
export const RotuloCustomizado: Story = { args: { label: "Importando clientes..." } };
export const Decorativo: Story = { args: { decorative: true } };
