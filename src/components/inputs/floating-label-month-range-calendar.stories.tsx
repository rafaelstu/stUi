import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelMonthRangeCalendar } from "./floating-label-month-range-calendar";

const meta = {
  title: "Inputs/FloatingLabelMonthRangeCalendar",
  component: FloatingLabelMonthRangeCalendar,
  args: { label: "Competência", onChange: fn(), onPresetSelect: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelMonthRangeCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { value: ["2024-01-01", "2024-06-01"] } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, value: ["2024-01-01", "2024-06-01"] } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const ComPresets: Story = { args: { presets: true } };
export const CalendarioSimples: Story = { args: { dualCalendar: false } };
export const SemRodape: Story = { args: { showFooterActions: false } };
