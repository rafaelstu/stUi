import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Truck, Users } from "lucide-react";
import { StEventCalendar } from "./st-event-calendar";
import {
  CALENDARIO_LEGENDAS,
  diaDoMes,
  eventosDoMes,
  eventosMultiDia,
} from "@/demos/_shared/data/kanban-calendario";

const meta = {
  title: "Dados/StEventCalendar",
  component: StEventCalendar,
  args: {
    items: [...eventosDoMes(-1), ...eventosDoMes(0), ...eventosDoMes(1)],
    legends: CALENDARIO_LEGENDAS,
    maxItemsPerDay: 3,
    weekStartsOn: 1,
    loading: false,
    onMonthChange: fn(),
    onDayClick: fn(),
  },
  argTypes: {
    maxItemsPerDay: { control: { type: "number", min: 0, max: 10 } },
    weekStartsOn: { control: "inline-radio", options: [0, 1] },
    loading: { control: "boolean" },
    month: { control: "text" },
    selectedDate: { control: "text" },
    minDate: { control: "text" },
    maxDate: { control: "text" },
    emptyContent: { control: "text" },
    items: { control: "object" },
    legends: { control: "object" },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof StEventCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const ComCliques: Story = {
  args: { onItemClick: fn(), onMoreClick: fn(), onLegendClick: fn(), maxItemsPerDay: 2 },
};

export const LegendaComIcones: Story = {
  args: {
    legends: CALENDARIO_LEGENDAS.map((legend) =>
      legend.id === "reuniao"
        ? { ...legend, icon: <Users /> }
        : legend.id === "entrega"
          ? { ...legend, icon: <Truck /> }
          : legend,
    ),
  },
};

export const MultiDia: Story = {
  args: { items: eventosMultiDia(), onItemClick: fn() },
};

export const DiaSelecionado: Story = {
  args: { defaultSelectedDate: diaDoMes(10) },
};

export const MesControlado: Story = {
  args: { month: diaDoMes(1, 1), selectedDate: diaDoMes(18, 1) },
};

export const SemanaNoDomingo: Story = {
  args: { weekStartsOn: 0 },
};

export const MinimoEMaximo: Story = {
  args: { minDate: diaDoMes(1, -1), maxDate: diaDoMes(1, 1) },
};

export const Vazio: Story = {
  args: { items: [], emptyContent: "Nenhum evento neste mês." },
};

export const Carregando: Story = {
  args: { loading: true },
};
