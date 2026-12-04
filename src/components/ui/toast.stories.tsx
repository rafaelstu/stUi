import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button";
import { toast, Toaster } from "./toast";

const meta = {
  title: "UI/Toast",
  component: Toaster,
  render: () => (
    <Toaster>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => toast.add({ title: "Pedido enviado", description: "Pedido #4821 a caminho." })}>Padrão</Button>
        <Button variant="outline" onClick={() => toast.add({ type: "success", title: "Salvo com sucesso" })}>Sucesso</Button>
        <Button variant="outline" onClick={() => toast.add({ type: "warning", title: "Estoque baixo" })}>Atenção</Button>
        <Button variant="outline" onClick={() => toast.add({ type: "error", title: "Falha ao salvar" })}>Erro</Button>
      </div>
    </Toaster>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tipos: Story = {};

export const ComAcao: Story = {
  render: () => (
    <Toaster>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({ title: "Item removido", actionProps: { children: "Desfazer", onClick: fn() } })
        }
      >
        Remover item
      </Button>
    </Toaster>
  ),
};

export const Persistente: Story = {
  render: () => (
    <Toaster>
      <Button variant="outline" onClick={() => toast.add({ title: "Fica até fechar", timeout: 0 })}>
        Mostrar
      </Button>
    </Toaster>
  ),
};
