import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";

const meta = {
  title: "UI/Dialog",
  component: DialogContent,
  args: { showCloseButton: true, closeLabel: "Fechar" },
  argTypes: { showCloseButton: { control: "boolean" }, closeLabel: { control: "text" } },
  render: (args) => (
    <Dialog onOpenChange={fn()}>
      <DialogTrigger render={<Button variant="outline" />}>Abrir dialog</DialogTrigger>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Confirmar envio</DialogTitle>
          <DialogDescription>O pedido #4821 será enviado ao cliente.</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton closeLabel="Cancelar" />
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof DialogContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SemBotaoX: Story = { args: { showCloseButton: false } };
export const RotuloCustomizado: Story = { args: { closeLabel: "Fechar janela de detalhes" } };
export const Aberto: Story = {
  render: (args) => (
    <Dialog defaultOpen>
      <DialogContent {...args}>
        <DialogHeader>
          <DialogTitle>Aberto inicialmente</DialogTitle>
          <DialogDescription>Útil para testes visuais.</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
};
