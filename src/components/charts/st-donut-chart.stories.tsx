import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StDonutChart } from "./st-donut-chart";

const data = [
  { name: "Loja física", value: 48200 },
  { name: "E-commerce", value: 36500 },
  { name: "Marketplace", value: 21800 },
  { name: "Televendas", value: 9400 },
];
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const meta = {
  title: "Gráficos/StDonutChart",
  component: StDonutChart,
  args: { data, ariaLabel: "Vendas por canal", formatValue: brl, style: { height: 300 }, onChartClick: fn() },
  argTypes: { theme: { control: "inline-radio", options: [undefined, "light", "dark"] } },
} satisfies Meta<typeof StDonutChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComRotulos: Story = { args: { showLabels: true, showLegend: false } };
export const Pizza: Story = { args: { radius: [0, "70%"], showTotal: false } };
export const FaixaDeCores: Story = { args: { colorRange: { from: "#bae6fd", to: "#0c4a6e" } } };
export const ComPadroes: Story = { args: { decal: true } };
export const Carregando: Story = { args: { loading: true } };
export const SemDados: Story = { args: { data: [], emptyText: "Nenhuma venda registrada." } };
