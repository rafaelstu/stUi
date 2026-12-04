import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelQuadrimestre } from "./floating-label-quadrimestre";

const meta = {
  title: "Inputs/FloatingLabelQuadrimestre",
  component: FloatingLabelQuadrimestre,
  args: { label: "Quadrimestre", onChange: fn() },
  argTypes: { disabled: { control: "boolean" }, alwaysFloatingLabel: { control: "boolean" } },
} satisfies Meta<typeof FloatingLabelQuadrimestre>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
export const Preenchido: Story = { args: { defaultQuadrimestre: { ano: 2024, quadrimestre: 2 } } };
export const ComErro: Story = { args: { error: "Campo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true, defaultQuadrimestre: { ano: 2024, quadrimestre: 2 } } };
export const LabelSempreFlutuante: Story = { args: { alwaysFloatingLabel: true } };
export const SomenteUmAno: Story = { args: { minDate: new Date(2024, 0, 1), maxDate: new Date(2024, 11, 31) } };
