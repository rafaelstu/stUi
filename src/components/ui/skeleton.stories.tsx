import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "./skeleton";

const meta = {
  title: "Loaders/Skeleton",
  component: Skeleton,
  args: { className: "h-4 w-60" },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Linha: Story = {};
export const Estatico: Story = { args: { className: "h-4 w-60 animate-none" } };
export const Circulo: Story = { args: { className: "size-12 rounded-full" } };

export const Card: Story = {
  render: () => (
    <div className="flex max-w-xs flex-col gap-3" role="status" aria-label="Carregando card">
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  ),
};
