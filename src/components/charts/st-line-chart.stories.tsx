import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StLineChart } from "./st-line-chart";

const labels = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const values = [118400, 96200, 134800, 142100, 128700, 156300];
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const meta = {
  title: "Gráficos/StLineChart",
  component: StLineChart,
  args: { data: { labels, series: [{ name: "Vendas", values }] }, ariaLabel: "Vendas mensais", formatValue: brl, style: { height: 300 }, onChartClick: fn() },
  argTypes: {
    variant: { control: "inline-radio", options: ["line", "area", "line-area"] },
    theme: { control: "select", options: ["sky", "teal", "green", "violet", "blue", "amber", "rose"] },
    colorMode: { control: "inline-radio", options: [undefined, "light", "dark"] },
  },
} satisfies Meta<typeof StLineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SoLinha: Story = { args: { variant: "line" } };
export const SoArea: Story = { args: { variant: "area", theme: "violet" } };
export const MultiplasSeries: Story = {
  args: { data: { labels, series: [{ name: "2024", values: [101, 89, 117, 122, 119, 133].map((v) => v * 1000) }, { name: "2025", values }] } },
};
export const MediaComRotulo: Story = { args: { averageLine: { label: { show: true } } } };
export const MetaFixa: Story = { args: { average: 150000, averageLabel: "Meta", averageLine: { label: { show: true }, lineStyle: { color: "#dc2626" } } } };
export const ZonasDeValor: Story = {
  args: { valueZones: [{ max: 120000, color: "#dc2626" }, { min: 120000, max: 150000, color: "#f59e0b" }, { min: 150000, color: "#16a34a" }] },
};
export const ComPadroes: Story = { args: { decal: true } };
export const Carregando: Story = { args: { loading: true } };
export const SemDados: Story = { args: { data: { labels: [], series: [] }, emptyText: "Sem vendas registradas." } };
