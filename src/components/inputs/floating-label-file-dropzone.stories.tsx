import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FloatingLabelFileDropzone } from "./floating-label-file-dropzone";

const meta = {
  title: "Inputs/FloatingLabelFileDropzone",
  component: FloatingLabelFileDropzone,
  args: { id: "dropzone", label: "Documento", value: null, onChange: fn(), onReject: fn() },
  argTypes: {
    accept: { control: "text" },
    maxSize: { control: "number" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    clearable: { control: "boolean" },
    error: { control: "text" },
    helperText: { control: "text" },
  },
} satisfies Meta<typeof FloatingLabelFileDropzone>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SomentePdf: Story = { args: { accept: ".pdf", helperText: "Apenas PDF." } };
export const TamanhoMaximo: Story = { args: { maxSize: 1024 * 1024, helperText: "Até 1 MB." } };
export const ComArquivo: Story = { args: { value: new File(["conteúdo"], "contrato.pdf", { type: "application/pdf" }) } };
export const Obrigatorio: Story = { args: { required: true } };
export const ComErro: Story = { args: { error: "Anexo obrigatório." } };
export const Desabilitado: Story = { args: { disabled: true } };
