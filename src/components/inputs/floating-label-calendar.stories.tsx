import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelCalendar } from "./floating-label-calendar";

const meta = {
  title: "Inputs/FloatingLabelCalendar",
  component: FloatingLabelCalendar,
  args: { label: "Data", onChange: fn(), onDateChange: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { value: "15/03/2024" } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, value: "15/03/2024" } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const MinimoMaximo: Story = { args: { value: "10/03/2024", minDate: "2024-03-05", maxDate: "2024-03-25" } };
export const FinsDeSemanaBloqueados: Story = { args: { disabledDates: { dayOfWeek: [0, 6] } } };
