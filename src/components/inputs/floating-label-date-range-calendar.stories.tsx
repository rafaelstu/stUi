import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelDateRangeCalendar } from "./floating-label-date-range-calendar";

const meta = {
  title: "Inputs/FloatingLabelDateRangeCalendar",
  component: FloatingLabelDateRangeCalendar,
  args: { label: "Período", onChange: fn(), onPresetSelect: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelDateRangeCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { value: { startDate: "2024-03-01", endDate: "2024-03-15" } } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, value: { startDate: "2024-03-01", endDate: "2024-03-15" } } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const ComPresets: Story = { args: { presets: true } };
export const SemRodape: Story = { args: { showFooterActions: false } };
export const DataEHora: Story = { args: { variant: "datetime" } };
export const MinimoMaximo: Story = { args: { minDate: "2024-03-05", maxDate: "2024-03-25" } };
