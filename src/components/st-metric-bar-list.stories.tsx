import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StMetricBarList } from "./st-metric-bar-list";

const items = [
  { label: "Cartão de crédito", value: 5400, valueLabel: { value: "5.400", percentage: "43,3%" } },
  { label: "Pix", value: 4100, valueLabel: { value: "4.100", percentage: "32,9%" } },
  { label: "Boleto", value: 2100, valueLabel: { value: "2.100", percentage: "16,8%" } },
];

const meta = {
  title: "Dados/StMetricBarList",
  component: StMetricBarList,
  args: {
    metrics: [{ title: "Atendimentos", text: "12.480" }, { title: "Satisfação", text: "92,4%" }],
    list: { title: "Formas de pagamento", maxValue: 6000, items },
  },
} satisfies Meta<typeof StMetricBarList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empilhada: Story = { args: { list: { title: "Formas de pagamento", maxValue: 6000, items, variant: "stacked" } } };
export const ComMeta: Story = { args: { list: { title: "Formas de pagamento", maxValue: 6000, items, target: 4000 } } };
export const Clicavel: Story = { args: { list: { title: "Formas de pagamento", maxValue: 6000, items, onItemClick: fn(), selectedIndex: 0 } } };
export const Meter: Story = { args: { barRole: "meter" } };
export const SomenteMetricas: Story = { args: { list: undefined } };
