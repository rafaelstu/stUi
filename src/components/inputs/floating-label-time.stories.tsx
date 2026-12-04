import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelTimePicker } from "./floating-label-time";

const meta = {
  title: "Inputs/FloatingLabelTimePicker",
  component: FloatingLabelTimePicker,
  args: { label: "Horário", onChange: fn(), onTimeChange: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { value: "09:30" } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, value: "09:30" } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const ComSegundos: Story = { args: { showSeconds: true, value: "09:30:15" } };
export const Relogio: Story = { args: { variant: "clock" } };
export const CarrosselERelogio: Story = { args: { variant: "both" } };
export const Expediente: Story = { args: { minuteStep: 15, minTime: "08:00", maxTime: "18:00" } };
export const ComConfirmacao: Story = { args: { requireConfirm: true, showNowButton: true, showClearButton: true } };
