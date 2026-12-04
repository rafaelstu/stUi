import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelMultiSelectInfinite } from "./floating-label-multi-select-infinite";

const opcoes = Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `Pessoa ${i + 1}` }));

const meta = {
  title: "Inputs/FloatingLabelMultiSelectInfinite",
  component: FloatingLabelMultiSelectInfinite,
  args: { label: "Pessoas", options: opcoes, hasNextPage: true, onLoadMore: fn(), onChange: fn(), onSearchChange: fn() },
  argTypes: {
    hasNextPage: { control: "boolean" },
    isFetchingNextPage: { control: "boolean" },
    isLoading: { control: "boolean" },
    filterOptions: { control: "boolean" },
    maxSelected: { control: "number" },
    showSelectAllButtons: { control: "boolean" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelMultiSelectInfinite>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CarregandoMais: Story = { args: { isFetchingNextPage: true } };
export const CarregandoInicial: Story = { args: { isLoading: true, options: [] } };
export const ComValores: Story = { args: { value: [1, 2, 3], maxVisibleBadges: 2 } };
export const LimiteDeTres: Story = { args: { maxSelected: 3, onMaxSelected: fn() } };
export const Vazio: Story = { args: { options: [], hasNextPage: false, emptyMessage: "Ninguém encontrado." } };
export const ComErro: Story = { args: { error: "Seleção obrigatória." } };
export const Desabilitado: Story = { args: { disabled: true, value: [1] } };
