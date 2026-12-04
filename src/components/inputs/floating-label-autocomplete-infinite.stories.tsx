import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelAutocompleteInfinite } from "./floating-label-autocomplete-infinite";

const opcoes = Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `Pessoa ${i + 1}` }));

const meta = {
  title: "Inputs/FloatingLabelAutocompleteInfinite",
  component: FloatingLabelAutocompleteInfinite,
  args: { label: "Pessoa", options: opcoes, hasNextPage: true, onLoadMore: fn(), onChange: fn(), onSearchChange: fn() },
  argTypes: {
    hasNextPage: { control: "boolean" },
    isFetchingNextPage: { control: "boolean" },
    isLoading: { control: "boolean" },
    allowFreeText: { control: "boolean" },
    activeClearUseEsc: { control: "boolean" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelAutocompleteInfinite>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CarregandoMais: Story = { args: { isFetchingNextPage: true } };
export const CarregandoInicial: Story = { args: { isLoading: true, options: [] } };
export const Vazio: Story = { args: { options: [], hasNextPage: false, emptyMessage: "Ninguém encontrado." } };
export const TextoLivre: Story = { args: { allowFreeText: true } };
export const EscLimpaDireto: Story = { args: { activeClearUseEsc: true, value: 3 } };
export const ComErro: Story = { args: { error: "Seleção inválida." } };
export const Desabilitado: Story = { args: { disabled: true, value: 2 } };
