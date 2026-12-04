import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DollarSign } from "lucide-react";
import { StIndicatorCard } from "./st-indicator-card";

const meta = {
  title: "Dados/StIndicatorCard",
  component: StIndicatorCard,
  args: { title: "Faturamento", value: "R$ 204.700,00", meta: "Novembro de 2025", iconSrc: <DollarSign /> },
} satisfies Meta<typeof StIndicatorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const VariacaoPositiva: Story = { args: { trend: { direction: "up", label: "+12,5%", context: "vs. mês anterior" } } };
export const AltaRuim: Story = { args: { title: "Inadimplência", value: "4,2%", trend: { direction: "up", label: "+0,8 p.p.", positiveIsGood: false } } };
export const Queda: Story = { args: { trend: { direction: "down", label: "-3,1%" } } };
export const ComModal: Story = { args: { textModal: "Soma das vendas líquidas no mês.", modalTitle: "Como interpretar" } };
export const Clicavel: Story = { args: { onClick: fn() } };
export const Selecionado: Story = { args: { onClick: fn(), isSelected: true } };
export const Carregando: Story = { args: { loading: true } };
