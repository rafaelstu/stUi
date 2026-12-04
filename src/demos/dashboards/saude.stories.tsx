import type { Meta, StoryObj } from "@storybook/react-vite";
import { SaudeDashboard } from "./saude";

const meta = {
  title: "Exemplos/Dashboard Saúde",
  component: SaudeDashboard,
  parameters: { layout: "fullscreen" },
  argTypes: {
    theme: { control: "inline-radio", options: ["light", "dark"] },
    pinHeader: { control: "boolean" },
    className: { control: "text" },
  },
  args: { className: "h-screen" },
} satisfies Meta<typeof SaudeDashboard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const TemaEscuro: Story = { args: { theme: "dark", labelSuffix: "tema escuro" } };

export const CabecalhoRolando: Story = { args: { pinHeader: false, labelSuffix: "cabeçalho solto" } };
