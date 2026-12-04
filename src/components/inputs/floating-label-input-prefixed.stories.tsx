import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelInputPrefixed } from "./floating-label-input-prefixed";

const meta = {
  title: "Inputs/FloatingLabelInputPrefixed",
  component: FloatingLabelInputPrefixed,
  args: {
    label: "Telefone",
    mode: "numeric",
    prefixOptions: ["+55", "+351", "+1"],
    prefixDefaultValue: "+55",
    prefixAriaLabel: "Código do país",
    onPrefixChange: fn(),
    onChange: fn(),
  },
  argTypes: {
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    prefixDisabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
    prefixWidthClassName: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelInputPrefixed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Moeda: Story = { args: { label: "Valor", prefixOptions: ["R$", "US$", "€"], prefixDefaultValue: "R$", prefixAriaLabel: "Moeda" } };
export const ComErro: Story = { args: { error: "Número inválido." } };
export const ComAjuda: Story = { args: { helperText: "Com DDD." } };
export const Obrigatorio: Story = { args: { required: true } };
export const Desabilitado: Story = { args: { disabled: true } };
export const PrefixoTravado: Story = { args: { prefixDisabled: true } };
