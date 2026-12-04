import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StKanban, type StKanbanColumn, type StKanbanItem } from "./st-kanban";
import {
  KANBAN_CARDS,
  KANBAN_CARDS_COMPLETOS,
  KANBAN_COLUNAS,
  KANBAN_COLUNAS_SEM_BACKLOG,
  KANBAN_FUNIL_CARDS,
  KANBAN_FUNIL_COLUNAS,
} from "@/demos/_shared/data/kanban-calendario";

const meta = {
  title: "Dados/StKanban",
  component: StKanban,
  args: {
    columns: KANBAN_COLUNAS,
    items: KANBAN_CARDS,
    loading: false,
    "aria-label": "Quadro kanban",
    onCardMove: fn(),
    onCardClick: fn(),
  },
  argTypes: {
    loading: { control: "boolean" },
    "aria-label": { control: "text" },
    emptyContent: { control: "text" },
    className: { control: "text" },
    listClassName: { control: "text" },
    columns: { control: "object" },
    items: { control: "object" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof StKanban>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Aplica os movimentos no estado local e repassa para os `fn()` de `args`. */
function ControlledBoard(props: Story["args"] & { columns: StKanbanColumn[]; items: StKanbanItem[] }) {
  const [columns, setColumns] = useState(props.columns);
  const [items, setItems] = useState(props.items);
  return (
    <StKanban
      {...props}
      columns={columns}
      items={items}
      onCardMove={(card, info) => {
        setItems(info.items);
        props.onCardMove?.(card, info);
      }}
      onColumnMove={
        props.onColumnMove
          ? (column, info) => {
              setColumns(info.columns);
              props.onColumnMove?.(column, info);
            }
          : undefined
      }
    />
  );
}

export const Basico: Story = {
  render: (args) => <ControlledBoard {...args} />,
};

export const ComResponsaveis: Story = {
  args: { columns: KANBAN_COLUNAS_SEM_BACKLOG, items: KANBAN_CARDS_COMPLETOS },
  render: (args) => <ControlledBoard {...args} />,
};

export const ComEtiquetas: Story = {
  args: {
    columns: KANBAN_COLUNAS_SEM_BACKLOG,
    items: KANBAN_CARDS.slice(2).map((card, index) => ({
      ...card,
      tags:
        index % 2 === 0
          ? [{ label: "Front-end", color: "var(--color-chart-1)" }, { label: "Urgente", color: "var(--color-destructive)" }]
          : [{ label: "Back-end" }],
    })),
  },
  render: (args) => <ControlledBoard {...args} />,
};

export const LimitesWip: Story = {
  args: {
    columns: KANBAN_COLUNAS_SEM_BACKLOG.map((column) =>
      column.id === "fazer" ? { ...column, limit: 2 } : column.id === "andamento" ? { ...column, limit: 3 } : column,
    ),
  },
  render: (args) => <ControlledBoard {...args} />,
};

export const ColunasReordenaveis: Story = {
  args: { onColumnMove: fn() },
  render: (args) => <ControlledBoard {...args} />,
};

export const ComCliques: Story = {
  args: { onCardDoubleClick: fn(), onColumnClick: fn() },
  render: (args) => <ControlledBoard {...args} />,
};

export const Vazio: Story = {
  args: { items: [], emptyContent: "Nenhum card nesta coluna" },
};

export const MuitasColunas: Story = {
  args: {
    columns: KANBAN_FUNIL_COLUNAS,
    items: KANBAN_FUNIL_CARDS,
    "aria-label": "Funil de vendas",
    className: "auto-cols-[15rem]",
    listClassName: "max-h-80",
    onColumnMove: fn(),
  },
  render: (args) => <ControlledBoard {...args} />,
};

export const Carregando: Story = {
  args: { loading: true },
};

export const SomenteLeitura: Story = {
  args: { onCardMove: undefined, onCardClick: undefined },
};
