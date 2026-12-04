import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Calendar } from "./calendar";

const meta = {
  title: "Inputs/Calendar",
  component: Calendar,
  args: { mode: "single", defaultMonth: new Date(2024, 2, 1), onSelect: fn() },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Intervalo: Story = { args: { mode: "range" } as never };
export const DoisMeses: Story = { args: { numberOfMonths: 2 } };
export const FinsDeSemanaBloqueados: Story = { args: { disabled: { dayOfWeek: [0, 6] } } };
export const ComSemanas: Story = { args: { showWeekNumber: true } };
