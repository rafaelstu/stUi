import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelMultiSelect } from "./floating-label-multi-select";

const frutas = ["Abacaxi", "Banana", "Caju", "Goiaba", "Laranja", "Manga", "Uva"];

const meta = {
  title: "Inputs/FloatingLabelMultiSelect",
  component: FloatingLabelMultiSelect,
  args: { label: "Frutas", options: frutas, onChange: fn() },
  argTypes: {
    maxSelected: { control: "number" },
    maxVisibleBadges: { control: "number" },
    showSelectAllButtons: { control: "boolean" },
    virtualized: { control: "boolean" },
    isLoading: { control: "boolean" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelMultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComValores: Story = { args: { value: ["Banana", "Caju", "Uva"], maxVisibleBadges: 2 } };
export const SelecionarTodos: Story = { args: { showSelectAllButtons: true } };
export const LimiteDeTres: Story = { args: { maxSelected: 3, onMaxSelected: fn() } };
export const Carregando: Story = { args: { isLoading: true, options: [] } };
export const Vazio: Story = { args: { options: [], emptyMessage: "Nada encontrado." } };
export const Virtualizado: Story = {
  args: { virtualized: true, options: Array.from({ length: 5000 }, (_, i) => ({ value: i, label: `Item ${i + 1}` })) },
};
export const Obrigatorio: Story = { args: { required: true, helperText: "Escolha ao menos uma." } };
export const ComErro: Story = { args: { error: "Seleção obrigatória." } };
export const Desabilitado: Story = { args: { disabled: true, value: ["Banana"] } };
