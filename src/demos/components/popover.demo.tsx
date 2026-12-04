import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DemoRow, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function PopoverControlado() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" className="w-fit" />}>Estado externo</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Controlado</PopoverTitle>
            <PopoverDescription>Esc ou clique fora fecha e atualiza `open`.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <DemoValue label="open" value={open} />
    </div>
  );
}

function PopoverEmDialog() {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Dialog com popover</DialogTrigger>
      <DialogContent ref={setContainer}>
        <DialogHeader>
          <DialogTitle>Popover dentro do dialog</DialogTitle>
          <DialogDescription>O portal usa o próprio dialog como container.</DialogDescription>
        </DialogHeader>
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" className="w-fit" />}>Abrir popover</PopoverTrigger>
          <PopoverContent container={container}>
            <PopoverTitle>Posicionamento fixo</PopoverTitle>
            <PopoverDescription>Sem deslocamento no primeiro frame.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </DialogContent>
    </Dialog>
  );
}

export default defineDemo({
  id: "popover",
  title: "Popover",
  category: "UI",
  description: "Conteúdo flutuante ancorado a um gatilho, com posicionamento configurável.",
  components: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverHeader", "PopoverTitle", "PopoverDescription"],
  keywords: ["flutuante", "dropdown", "balão", "overlay"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["PopoverTrigger", "PopoverContent", "PopoverTitle", "PopoverDescription"],
      render: () => (
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>Abrir popover</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Dimensões</PopoverTitle>
              <PopoverDescription>Defina as dimensões da camada.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      ),
    },
    {
      id: "lados",
      title: "Lado (side)",
      props: ['side="top"', 'side="right"', 'side="bottom"', 'side="left"'],
      render: () => (
        <DemoRow className="justify-center py-16">
          {(["top", "right", "bottom", "left"] as const).map((side) => (
            <Popover key={side}>
              <PopoverTrigger render={<Button variant="outline" />}>{side}</PopoverTrigger>
              <PopoverContent side={side} className="w-48">
                <PopoverDescription>Aberto em {side}.</PopoverDescription>
              </PopoverContent>
            </Popover>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "alinhamento",
      title: "Alinhamento e deslocamento",
      props: ['align="start"', 'align="end"', "sideOffset={12}", "alignOffset={8}"],
      render: () => (
        <DemoRow>
          {(["start", "center", "end"] as const).map((align) => (
            <Popover key={align}>
              <PopoverTrigger render={<Button variant="outline" />}>{align}</PopoverTrigger>
              <PopoverContent align={align} sideOffset={12} alignOffset={align === "center" ? 0 : 8} className="w-48">
                <PopoverDescription>align={align}</PopoverDescription>
              </PopoverContent>
            </Popover>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "formulario",
      title: "Com campos",
      props: ["className", "Input", "Label"],
      render: () => (
        <Popover>
          <PopoverTrigger render={<Button />}>Renomear</PopoverTrigger>
          <PopoverContent className="w-80">
            <PopoverHeader>
              <PopoverTitle>Renomear relatório</PopoverTitle>
            </PopoverHeader>
            <div className="grid gap-2">
              <Label htmlFor="pop-nome">Nome</Label>
              <Input id="pop-nome" defaultValue="Vendas Q4 2026" />
            </div>
          </PopoverContent>
        </Popover>
      ),
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["open", "onOpenChange"],
      render: () => <PopoverControlado />,
    },
    {
      id: "em-dialog",
      title: "Dentro de um Dialog",
      description: "Use `container` para renderizar o popover no portal do dialog.",
      props: ["container", "positionMethod"],
      render: () => <PopoverEmDialog />,
    },
  ],
});
