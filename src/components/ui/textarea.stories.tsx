import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Textarea } from "./textarea";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  args: { placeholder: "Escreva sua mensagem", onChange: fn(), "aria-label": "Mensagem" },
  argTypes: { disabled: { control: "boolean" }, rows: { control: "number" } },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Indisponível" } };
export const Invalido: Story = { args: { "aria-invalid": true, defaultValue: "Texto inválido" } };
export const SeisLinhas: Story = { args: { rows: 6 } };
