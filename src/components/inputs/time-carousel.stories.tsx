import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CarrosselTempo } from "./time-carousel";
import { RelogioTempo } from "./time-clock";

const meta = {
  title: "Inputs/CarrosselTempo",
  component: CarrosselTempo,
  args: { valor: 10, max: 23, ariaLabel: "Horas", unidade: "horas", onChange: fn() },
} satisfies Meta<typeof CarrosselTempo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horas: Story = {};
export const MinutosDeCincoEmCinco: Story = {
  args: { valor: 15, valores: Array.from({ length: 12 }, (_, i) => i * 5), ariaLabel: "Minutos", unidade: "minutos" },
};
export const ComItensDesabilitados: Story = { args: { isDisabled: (v: number) => v < 8 || v > 18 } };
export const Relogio: Story = {
  render: () => (
    <RelogioTempo modo="hora" valor={9} valores={Array.from({ length: 24 }, (_, i) => i)} ariaLabel="Horas" onChange={fn()} />
  ),
};
