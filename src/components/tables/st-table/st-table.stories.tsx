import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StTable } from "./st-table";
import {
  PEDIDOS,
  PEDIDOS_CURTOS,
  gerarPedidos,
  type Pedido,
} from "@/demos/_shared/data/tabelas";
import {
  colunasPedidoBasicas,
  colunasPedidoCompletas,
  getPedidoId,
  getPedidoLabel,
  pedidoTone,
} from "@/demos/components/st-table-shared";

const meta = {
  title: "Tabelas/StTable",
  component: StTable<Pedido>,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    data: PEDIDOS_CURTOS,
    columns: colunasPedidoBasicas,
    getRowId: getPedidoId,
    getRowLabel: getPedidoLabel,
    caption: "Pedidos",
    height: 380,
    onRowClick: fn(),
    onRowSelectionChange: fn(),
    onRowReorder: fn(),
  },
  argTypes: {
    selectionMode: { control: "inline-radio", options: [undefined, "single", "multi"] },
    loader: { control: "select", options: ["spinner", "squares", "square-snake"] },
    loading: { control: "boolean" },
    virtualized: { control: "boolean" },
    showFilters: { control: "boolean" },
    showGlobalFilter: { control: "boolean" },
    showCaption: { control: "boolean" },
    enableRowReorder: { control: "boolean" },
    enableColumnResize: { control: "boolean" },
    enableColumnReorder: { control: "boolean" },
    enableColumnPinning: { control: "boolean" },
    enableColumnHiding: { control: "boolean" },
    pageSize: { control: "number" },
  },
} satisfies Meta<typeof StTable<Pedido>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const ComLegendaVisivel: Story = { args: { showCaption: true } };

export const OrdenacaoEFiltros: Story = {
  args: {
    data: PEDIDOS,
    columns: colunasPedidoCompletas,
    manualSorting: false,
    manualFiltering: false,
    showFilters: true,
    showGlobalFilter: true,
    filterDebounceMs: 0,
    pageSize: 10,
  },
};

export const SelecaoMultipla: Story = { args: { selectionMode: "multi" } };

export const SelecaoUnica: Story = { args: { selectionMode: "single", selectOnRowClick: true } };

export const Paginacao: Story = {
  args: { data: PEDIDOS, pageSize: 8, pageSizeOptions: [8, 16, 32], height: 420 },
};

export const Expansao: Story = {
  args: {
    getRowCanExpand: () => true,
    expandedComponent: ({ row }) => (
      <p className="p-3 text-sm">
        {row.cliente} — {row.itens} itens, {row.cidade}/{row.uf}.
      </p>
    ),
  },
};

export const ReordenarLinhas: Story = { args: { enableRowReorder: true } };

export const ColunasConfiguraveis: Story = {
  args: {
    columns: colunasPedidoCompletas,
    enableColumnReorder: true,
    enableColumnResize: true,
    enableColumnPinning: true,
    enableColumnHiding: true,
    showColumnVisibility: true,
  },
};

export const AcoesPorLinha: Story = {
  args: {
    rowActions: (row) => [
      { label: "Editar", onSelect: fn() },
      { label: "Excluir", destructive: true, disabled: row.status === "pago", onSelect: fn() },
    ],
  },
};

export const TonsDeLinha: Story = { args: { getRowTone: pedidoTone } };

export const Virtualizada10000Linhas: Story = {
  args: {
    data: gerarPedidos(10000, 99),
    columns: colunasPedidoCompletas,
    virtualized: true,
    manualSorting: false,
    manualFiltering: false,
    showFilters: true,
  },
};

export const Carregando: Story = { args: { data: [], loading: true } };

export const Vazia: Story = { args: { data: [], emptyMessage: "Nenhum pedido neste período." } };

export const Erro: Story = { args: { data: [], error: "Não foi possível carregar os pedidos." } };
