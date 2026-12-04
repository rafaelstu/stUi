import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Spinner } from "./spinner";

const meta = {
  title: "Loaders/Spinner",
  component: Spinner,
  argTypes: { className: { control: "text" } },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Grande: Story = { args: { className: "size-10 text-primary" } };
export const RotuloCustomizado: Story = { args: { "aria-label": "Carregando pedidos" } };

export const NoBotao: Story = {
  render: () => (
    <Button disabled>
      <Spinner aria-hidden data-icon="inline-start" /> Salvando…
    </Button>
  ),
};
