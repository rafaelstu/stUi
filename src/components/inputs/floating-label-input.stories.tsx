import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Eye, Search } from "lucide-react";
import { FloatingLabelInput } from "./floating-label-input";

const meta = {
  title: "Inputs/FloatingLabelInput",
  component: FloatingLabelInput,
  args: { label: "Nome completo", uppercase: false, onChange: fn() },
  argTypes: {
    mode: { control: "select", options: [undefined, "numeric", "alpha", "alphanumeric"] },
    iconPosition: { control: "inline-radio", options: ["left", "right"] },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    alwaysFloatingLabel: { control: "boolean" },
    jumpFocusOnEnter: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComValor: Story = { args: { defaultValue: "Maria Souza" } };
export const Numerico: Story = { args: { label: "Número", mode: "numeric" } };
export const Maiusculas: Story = { args: { label: "Cidade", uppercase: true } };
export const Obrigatorio: Story = { args: { required: true } };
export const ComAjuda: Story = { args: { helperText: "Como consta no documento." } };
export const ComErro: Story = { args: { error: "Campo inválido.", defaultValue: "x" } };
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Bloqueado" } };
export const IconeEsquerda: Story = { args: { label: "Buscar", icon: <Search className="size-4" /> } };
export const IconeAcao: Story = {
  args: { label: "Senha", type: "password", icon: <Eye className="size-4" />, iconPosition: "right", onIconClick: fn(), iconAriaLabel: "Mostrar senha" },
};
