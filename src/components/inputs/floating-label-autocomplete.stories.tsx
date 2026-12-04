import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelAutocomplete } from "./floating-label-autocomplete";

const estados = [
  { value: "SP", label: "São Paulo" },
  { value: "RJ", label: "Rio de Janeiro" },
  { value: "MG", label: "Minas Gerais" },
  { value: "BA", label: "Bahia" },
  { value: "RS", label: "Rio Grande do Sul" },
];

const meta = {
  title: "Inputs/FloatingLabelAutocomplete",
  component: FloatingLabelAutocomplete,
  args: { label: "Estado", options: estados, onChange: fn(), onSearchChange: fn() },
  argTypes: {
    returnObject: { control: "boolean" },
    allowCustomValue: { control: "boolean" },
    virtualized: { control: "boolean" },
    isLoading: { control: "boolean" },
    clearable: { control: "boolean" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelAutocomplete>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComValor: Story = { args: { value: "SP" } };
export const RetornaObjeto: Story = { args: { returnObject: true } };
export const ValorLivre: Story = { args: { allowCustomValue: true } };
export const Carregando: Story = { args: { isLoading: true, options: [] } };
export const Vazio: Story = { args: { options: [], emptyMessage: "Nenhum estado encontrado." } };
export const Virtualizado: Story = {
  args: { virtualized: true, options: Array.from({ length: 5000 }, (_, i) => ({ value: i, label: `Item ${i + 1}` })) },
};
export const ComErro: Story = { args: { error: "Estado inválido." } };
export const Desabilitado: Story = { args: { disabled: true, value: "RJ" } };
