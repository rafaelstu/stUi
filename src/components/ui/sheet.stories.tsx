import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

const meta = {
  title: "UI/Sheet",
  component: SheetContent,
  args: { side: "right", showCloseButton: true, closeLabel: "Fechar" },
  argTypes: {
    side: { control: "select", options: ["right", "left", "top", "bottom"] },
    showCloseButton: { control: "boolean" },
  },
  render: (args) => (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Abrir painel</SheetTrigger>
      <SheetContent {...args}>
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
          <SheetDescription>Refine a lista de pedidos.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button />}>Aplicar</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
} satisfies Meta<typeof SheetContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Direita: Story = {};
export const Esquerda: Story = { args: { side: "left" } };
export const Topo: Story = { args: { side: "top" } };
export const Base: Story = { args: { side: "bottom" } };
export const SemBotaoX: Story = { args: { showCloseButton: false } };
