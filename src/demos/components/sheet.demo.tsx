import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { DemoRow, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const LADOS = ["right", "left", "top", "bottom"] as const;

function SheetControlado() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" className="w-fit" onClick={() => setOpen(true)}>
        Abrir por estado
      </Button>
      <DemoValue label="open" value={open} />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Painel controlado</SheetTitle>
            <SheetDescription>Fechar com Esc, clique fora ou X atualiza o estado.</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default defineDemo({
  id: "sheet",
  title: "Sheet",
  category: "UI",
  description: "Painel lateral deslizante baseado em dialog modal, em quatro lados.",
  components: ["Sheet", "SheetTrigger", "SheetContent", "SheetHeader", "SheetFooter", "SheetTitle", "SheetDescription", "SheetClose"],
  keywords: ["drawer", "gaveta", "painel lateral", "off-canvas"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["SheetTrigger", "SheetContent", "SheetTitle"],
      render: () => (
        <Sheet>
          <SheetTrigger render={<Button variant="outline" />}>Abrir painel</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>Refine a lista de pedidos.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      ),
    },
    {
      id: "lados",
      title: "Lados",
      props: ['side="right"', 'side="left"', 'side="top"', 'side="bottom"'],
      render: () => (
        <DemoRow>
          {LADOS.map((side) => (
            <Sheet key={side}>
              <SheetTrigger render={<Button variant="outline" />}>{side}</SheetTrigger>
              <SheetContent side={side}>
                <SheetHeader>
                  <SheetTitle>Painel ({side})</SheetTitle>
                  <SheetDescription>Desliza a partir do lado {side}.</SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "formulario",
      title: "Com formulário e rodapé",
      props: ["SheetFooter", "SheetClose render"],
      render: () => (
        <Sheet>
          <SheetTrigger render={<Button />}>Editar perfil</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Editar perfil</SheetTitle>
              <SheetDescription>Atualize seus dados de contato.</SheetDescription>
            </SheetHeader>
            <div className="grid gap-2 px-4">
              <Label htmlFor="sheet-email">E-mail</Label>
              <Input id="sheet-email" type="email" defaultValue="ana.souza@empresa.com.br" />
            </div>
            <SheetFooter>
              <SheetClose render={<Button />}>Salvar</SheetClose>
              <SheetClose render={<Button variant="outline" />}>Cancelar</SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ),
    },
    {
      id: "sem-x",
      title: "Sem botão X e rótulo customizado",
      props: ["showCloseButton={false}", 'closeLabel="Fechar painel"'],
      render: () => (
        <DemoRow>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>Sem X</SheetTrigger>
            <SheetContent showCloseButton={false}>
              <SheetHeader>
                <SheetTitle>Sem botão X</SheetTitle>
                <SheetDescription>Feche com Esc ou pelo botão do rodapé.</SheetDescription>
              </SheetHeader>
              <SheetFooter>
                <SheetClose render={<Button variant="outline" />}>Fechar</SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>Rótulo customizado</SheetTrigger>
            <SheetContent closeLabel="Fechar painel de notificações">
              <SheetHeader>
                <SheetTitle>Notificações</SheetTitle>
                <SheetDescription>Nenhuma notificação nova.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </DemoRow>
      ),
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["open", "onOpenChange"],
      render: () => <SheetControlado />,
    },
  ],
});
