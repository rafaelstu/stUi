import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelTextarea } from "./floating-label-text-area";

const meta = {
  title: "Inputs/FloatingLabelTextarea",
  component: FloatingLabelTextarea,
  args: { label: "Observações", rows: 3, onChange: fn() },
  argTypes: {
    rows: { control: "number" },
    autoResize: { control: "boolean" },
    uppercase: { control: "boolean" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelTextarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AutoResize: Story = { args: { autoResize: true, rows: 2, defaultValue: "Linha 1\nLinha 2\nLinha 3" } };
export const Maiusculas: Story = { args: { uppercase: true } };
export const Obrigatorio: Story = { args: { required: true } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const ComAjuda: Story = { args: { helperText: "Máximo de 200 caracteres.", maxLength: 200 } };
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Texto fixo" } };
