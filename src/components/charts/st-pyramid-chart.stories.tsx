import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StPyramidChart } from "./st-pyramid-chart";

const data = {
  labels: ["0–9", "10–19", "20–29", "30–39", "40–49", "50+"],
  left: { name: "Homens", data: [12400, 13100, 15800, 16900, 14200, 25000] },
  right: { name: "Mulheres", data: [11900, 12700, 16300, 17800, 15100, 29400] },
};

const meta = {
  title: "Gráficos/StPyramidChart",
  component: StPyramidChart,
  args: { data, ariaLabel: "População por faixa etária", style: { height: 340 }, onChartClick: fn() },
  argTypes: { theme: { control: "inline-radio", options: [undefined, "light", "dark"] } },
} satisfies Meta<typeof StPyramidChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invertido: Story = { args: { inverse: true } };
export const SemValoresNemTotais: Story = { args: { showValues: false, showTotals: false } };
export const ComPadroes: Story = { args: { decal: true } };
export const Carregando: Story = { args: { loading: true } };
export const SemDados: Story = {
  args: { data: { labels: [], left: { name: "Homens", data: [] }, right: { name: "Mulheres", data: [] } }, emptyText: "Sem dados populacionais." },
};
