import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PackageIcon } from "lucide-react";
import { StTitle } from "./st-title";
import { Button } from "./ui/button";

const meta = {
  title: "Layouts/StTitle",
  component: StTitle,
  args: { title: "Pedidos", description: "Acompanhe o status de cada pedido.", metadata: "Atualizado às 14:32" },
  argTypes: { headingLevel: { control: "select", options: [1, 2, 3, 4, 5, 6] } },
} satisfies Meta<typeof StTitle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SoTitulo: Story = { args: { description: undefined, metadata: undefined } };
export const ComIcone: Story = { args: { icon: <PackageIcon className="size-8 text-primary" /> } };
export const ComAcoes: Story = { args: { actions: <Button onClick={fn()}>Novo pedido</Button> } };
export const Subsecao: Story = { args: { headingLevel: 3, title: "Subseção" } };
