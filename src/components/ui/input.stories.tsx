import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Input } from "./input";
import { Label } from "./label";

const meta = {
  title: "UI/Input",
  component: Input,
  args: { placeholder: "Digite aqui", onChange: fn(), "aria-label": "Campo de texto" },
  argTypes: {
    type: { control: "select", options: ["text", "email", "password", "number", "date", "search", "file"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Indisponível" } };
export const SomenteLeitura: Story = { args: { readOnly: true, defaultValue: "Somente leitura" } };
export const Invalido: Story = { args: { "aria-invalid": true, defaultValue: "ana@empresa" } };
export const Senha: Story = { args: { type: "password" } };
export const Arquivo: Story = { args: { type: "file" } };

export const ComLabel: Story = {
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="story-input">E-mail</Label>
      <Input {...args} id="story-input" aria-label={undefined} type="email" />
    </div>
  ),
};
