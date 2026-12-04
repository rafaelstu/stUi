import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StBarChart } from "./st-bar-chart";

const labels = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const data = { labels, series: [{ name: "Vendas", data: [118400, 96200, 134800, 142100, 128700, 156300] }] };
const brl = (v: number | null) => (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const meta = {
  title: "Gráficos/StBarChart",
  component: StBarChart,
  args: { data, ariaLabel: "Vendas mensais", valueFormatter: brl, style: { height: 300 }, onChartClick: fn() },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    selectionMode: { control: "inline-radio", options: [undefined, "single", "multiple"] },
    theme: { control: "inline-radio", options: [undefined, "light", "dark"] },
    loading: { control: "boolean" },
    decal: { control: "boolean" },
  },
} satisfies Meta<typeof StBarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Horizontal: Story = { args: { orientation: "horizontal" } };
export const MultiplasSeries: Story = {
  args: { data: { labels, series: [{ name: "2024", data: [101, 89, 117, 122, 119, 133] }, { name: "2025", data: [118, 96, 135, 142, 129, 156] }] } },
};
export const Empilhado: Story = {
  args: { data: { labels, series: [{ name: "Líquidas", stack: "t", data: [110, 90, 125, 134, 120, 146] }, { name: "Devoluções", stack: "t", data: [8, 6, 9, 8, 9, 10] }] } },
};
export const ComMeta: Story = { args: { meta: 140000, metaLabel: "Meta mensal" } };
export const FaixaDeCores: Story = { args: { colorRange: { from: "#a7f3d0", to: "#065f46" } } };
export const SelecaoMultipla: Story = { args: { selectionMode: "multiple", onSelectionChange: fn() } };
export const ComPadroes: Story = { args: { decal: true } };
export const Carregando: Story = { args: { loading: true } };
export const SemDados: Story = { args: { data: { labels: [], series: [] }, emptyText: "Nenhuma venda no período." } };
