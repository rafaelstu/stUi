import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelDateTimePicker } from "./floating-label-datetime";

const meta = {
  title: "Inputs/FloatingLabelDateTimePicker",
  component: FloatingLabelDateTimePicker,
  args: { label: "Agendamento", onChange: fn(), onDateChange: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelDateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { value: "15/03/2024 14:30" } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, value: "15/03/2024 14:30" } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const ComAtalhos: Story = { args: { showNowButton: true, showClearButton: true } };
export const FinsDeSemanaBloqueados: Story = { args: { disabledDates: { dayOfWeek: [0, 6] } } };
