import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { UsersIcon } from "lucide-react";
import { StCard } from "./st-card";

const meta = {
  title: "UI/StCard",
  component: StCard,
  args: {
    gutter: "p-4",
    header: "Receita do mês",
    content: <span className="text-2xl font-semibold">R$ 128.450,00</span>,
    footer: "+8% em relação a outubro",
  },
  argTypes: {
    loading: { control: "boolean" },
    edgeIcon: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof StCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComIcone: Story = { args: { icon: <UsersIcon className="size-8 text-primary" aria-hidden /> } };
export const IconeLateral: Story = { args: { icon: <UsersIcon className="size-8 text-primary" aria-hidden />, edgeIcon: true } };
export const Carregando: Story = { args: { loading: true } };
export const Clicavel: Story = { args: { onClick: fn(), ariaLabel: "Abrir receita do mês", cursorPointer: true, hoverClass: "hover:shadow-lg" } };
export const ClicavelDesabilitado: Story = { args: { onClick: fn(), disabled: true, ariaLabel: "Receita indisponível" } };
