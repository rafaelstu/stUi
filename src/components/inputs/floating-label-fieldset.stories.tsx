import type { Meta, StoryObj } from "@storybook/react-vite";
import { FloatingLabelFieldset } from "./floating-label-fieldset";
import { FloatingLabelInput } from "./floating-label-input";

const meta = {
  title: "Inputs/FloatingLabelFieldset",
  component: FloatingLabelFieldset,
  args: {
    label: "Endereço",
    children: (
      <div className="grid gap-2 sm:grid-cols-2">
        <FloatingLabelInput label="Rua" uppercase={false} />
        <FloatingLabelInput label="Número" mode="numeric" />
      </div>
    ),
  },
  argTypes: {
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelFieldset>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Obrigatorio: Story = { args: { required: true } };
export const ComAjuda: Story = { args: { helperText: "Preencha ao menos um campo." } };
export const ComErro: Story = { args: { error: "Preencha ao menos um campo." } };
export const Desabilitado: Story = { args: { disabled: true } };
