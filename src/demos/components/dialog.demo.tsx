import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DemoRow, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function DialogControlado() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <DemoRow>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Abrir por estado
        </Button>
        <Button variant="ghost" onClick={() => setOpen((v) => !v)}>
          Alternar
        </Button>
      </DemoRow>
      <DemoValue label="open" value={open} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog controlado</DialogTitle>
            <DialogDescription>O estado `open` vive no componente pai.</DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DialogFormulario() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <Dialog>
        <DialogTrigger render={<Button />}>Novo cliente</DialogTrigger>
        <DialogContent>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              log(`Cliente salvo: ${new FormData(e.currentTarget).get("nome")}`);
            }}
          >
            <DialogHeader>
              <DialogTitle>Novo cliente</DialogTitle>
              <DialogDescription>Informe os dados básicos do cadastro.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              <Label htmlFor="dlg-nome">Nome</Label>
              <Input id="dlg-nome" name="nome" defaultValue="Mercado Boa Vista Ltda." />
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" type="button" />}>Cancelar</DialogClose>
              <DialogClose render={<Button type="submit" />}>Salvar</DialogClose>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {view}
    </div>
  );
}

export default defineDemo({
  id: "dialog",
  title: "Dialog",
  category: "UI",
  description: "Janela modal acessível (foco preso, Esc fecha) com cabeçalho, rodapé e botão de fechar.",
  components: ["Dialog", "DialogTrigger", "DialogContent", "DialogHeader", "DialogFooter", "DialogTitle", "DialogDescription", "DialogClose"],
  keywords: ["modal", "janela", "popup", "confirmação", "diálogo"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["DialogTrigger", "DialogContent", "DialogTitle", "DialogDescription"],
      render: () => (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Abrir dialog</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Política de privacidade</DialogTitle>
              <DialogDescription>Atualizamos os termos de uso em 01/11/2026.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      ),
    },
    {
      id: "rodape",
      title: "Rodapé com botão de fechar",
      props: ["DialogFooter showCloseButton", "closeLabel"],
      render: () => (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Com rodapé</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Exportação concluída</DialogTitle>
              <DialogDescription>O relatório de vendas foi gerado.</DialogDescription>
            </DialogHeader>
            <DialogFooter showCloseButton closeLabel="Entendi" />
          </DialogContent>
        </Dialog>
      ),
    },
    {
      id: "sem-x",
      title: "Sem botão X",
      props: ["showCloseButton={false}"],
      render: () => (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Sem X</DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogHeader>
              <DialogTitle>Confirmar exclusão</DialogTitle>
              <DialogDescription>Esta ação não pode ser desfeita.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancelar</DialogClose>
              <DialogClose render={<Button variant="destructive" />}>Excluir</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ),
    },
    {
      id: "rotulo-fechar",
      title: "Rótulo do X traduzido",
      props: ['closeLabel="Close dialog"'],
      render: () => (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Rótulo customizado</DialogTrigger>
          <DialogContent closeLabel="Fechar janela de detalhes">
            <DialogHeader>
              <DialogTitle>Detalhes do pedido</DialogTitle>
              <DialogDescription>O leitor de tela anuncia o rótulo personalizado do X.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      ),
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["open", "onOpenChange"],
      render: () => <DialogControlado />,
    },
    {
      id: "formulario",
      title: "Formulário dentro do dialog",
      props: ["form", "DialogClose render"],
      render: () => <DialogFormulario />,
    },
    {
      id: "largura",
      title: "Largura customizada",
      props: ['className="sm:max-w-lg"'],
      render: () => (
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Dialog largo</DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Resumo trimestral</DialogTitle>
              <DialogDescription>Conteúdo mais largo para tabelas ou pré-visualizações.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      ),
    },
  ],
});
