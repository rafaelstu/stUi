import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StBarListCard } from "./st-bar-list-card";

const items = [
  { label: "Unidade Curitiba", value: 92.4 },
  { label: "Unidade Porto Alegre", value: 87.1 },
  { label: "Unidade São Paulo", value: 81.6 },
  { label: "Unidade Recife", value: 68.3 },
];

const meta = {
  title: "Dados/StBarListCard",
  component: StBarListCard,
  args: { title: "Ocupação por unidade", items, maxValue: 100 },
  argTypes: { barRole: { control: "inline-radio", options: ["progressbar", "meter"] } },
} satisfies Meta<typeof StBarListCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComMeta: Story = { args: { target: 75, targetLabel: "Meta 75%" } };
export const CorSolida: Story = { args: { color: "#7c3aed" } };
export const Clicavel: Story = { args: { onItemClick: fn(), selectedIndex: 1 } };
export const Meter: Story = { args: { barRole: "meter" } };
export const Vazio: Story = { args: { items: [], emptyText: "Nenhuma unidade cadastrada." } };
