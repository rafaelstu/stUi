import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast, Toaster } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { expectNoA11yViolations } from "../a11y";

describe("Dialog", () => {
  const ui = (props: { closeLabel?: string; showCloseButton?: boolean } = {}) => (
    <Dialog>
      <DialogTrigger render={<Button />}>Abrir</DialogTrigger>
      <DialogContent {...props}>
        <DialogHeader>
          <DialogTitle>Título</DialogTitle>
          <DialogDescription>Descrição</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton closeLabel="Cancelar" />
      </DialogContent>
    </Dialog>
  );

  it("abre, nomeia pelo título e fecha com Esc", async () => {
    const user = userEvent.setup();
    render(ui());
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    const dialog = await screen.findByRole("dialog", { name: "Título" });
    expect(dialog).toHaveAccessibleDescription("Descrição");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("botão X usa o rótulo padrão e o customizado", async () => {
    const user = userEvent.setup();
    const { unmount } = render(ui());
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(await screen.findByRole("button", { name: "Fechar" })).toBeInTheDocument();
    unmount();
    render(ui({ closeLabel: "Fechar detalhes" }));
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(await screen.findByRole("button", { name: "Fechar detalhes" })).toBeInTheDocument();
  });

  it("showCloseButton=false remove o X; botão do rodapé fecha", async () => {
    const user = userEvent.setup();
    render(ui({ showCloseButton: false }));
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await screen.findByRole("dialog");
    expect(screen.queryByRole("button", { name: "Fechar" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("sem violações de acessibilidade quando aberto", async () => {
    const user = userEvent.setup();
    render(ui());
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    const dialog = await screen.findByRole("dialog");
    await expectNoA11yViolations(dialog);
  });
});

describe("Sheet", () => {
  it("abre com o lado informado, rótulo do X e fecha com Esc", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger render={<Button />}>Abrir</SheetTrigger>
        <SheetContent side="left" closeLabel="Fechar painel">
          <SheetHeader>
            <SheetTitle>Filtros</SheetTitle>
            <SheetDescription>Refine</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    const dialog = await screen.findByRole("dialog", { name: "Filtros" });
    expect(dialog).toHaveAttribute("data-side", "left");
    expect(screen.getByRole("button", { name: "Fechar painel" })).toBeInTheDocument();
    await expectNoA11yViolations(dialog);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("Popover", () => {
  it("abre pelo gatilho com aria-expanded e fecha com Esc", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger render={<Button />}>Abrir</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Dimensões</PopoverTitle>
          <PopoverDescription>Defina</PopoverDescription>
        </PopoverContent>
      </Popover>,
    );
    const gatilho = screen.getByRole("button", { name: "Abrir" });
    expect(gatilho).toHaveAttribute("aria-expanded", "false");
    await user.click(gatilho);
    expect(await screen.findByText("Dimensões")).toBeInTheDocument();
    expect(gatilho).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("Dimensões")).not.toBeInTheDocument());
  });

  it("chama onOpenChange quando controlado", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Popover open={false} onOpenChange={onOpenChange}>
        <PopoverTrigger render={<Button />}>Abrir</PopoverTrigger>
        <PopoverContent>Conteúdo</PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
  });
});

describe("Tooltip", () => {
  it("abre ao focar o gatilho e relaciona a dica", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button />}>Salvar</TooltipTrigger>
          <TooltipContent>Salvar rascunho</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveFocus();
    expect(await screen.findByText("Salvar rascunho")).toBeInTheDocument();
  });
});

describe("Collapsible", () => {
  it("alterna o painel e aria-expanded", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <Collapsible onOpenChange={onOpenChange}>
        <CollapsibleTrigger render={<Button />}>Detalhes</CollapsibleTrigger>
        <CollapsibleContent>Entrega em 3 dias</CollapsibleContent>
      </Collapsible>,
    );
    const gatilho = screen.getByRole("button", { name: "Detalhes" });
    expect(gatilho).toHaveAttribute("aria-expanded", "false");
    await user.click(gatilho);
    expect(gatilho).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByText("Entrega em 3 dias")).toBeVisible();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    await expectNoA11yViolations(container);
  });
});

describe("Toast", () => {
  it("exibe o toast com rótulo do tipo, descrição e botão de fechar", async () => {
    const user = userEvent.setup();
    render(
      <Toaster>
        <Button onClick={() => toast.add({ type: "error", title: "Falha ao salvar", description: "Tente de novo", timeout: 0 })}>
          Disparar
        </Button>
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "Disparar" }));
    expect(await screen.findByText("Falha ao salvar")).toBeInTheDocument();
    expect(screen.getByText("Tente de novo")).toBeInTheDocument();
    expect(screen.getByText("Erro:")).toBeInTheDocument();
    const fechar = document.querySelector<HTMLElement>('[data-slot="toast-close"]')!;
    expect(fechar).toHaveAttribute("aria-label", "Fechar notificação");
    await user.click(fechar);
    await waitFor(() => expect(screen.queryByText("Falha ao salvar")).not.toBeInTheDocument());
  });

  it("executa a ação do toast", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Toaster>
        <Button onClick={() => toast.add({ title: "Item removido", timeout: 0, actionProps: { children: "Desfazer", onClick } })}>
          Remover
        </Button>
      </Toaster>,
    );
    await user.click(screen.getByRole("button", { name: "Remover" }));
    await user.click(await screen.findByText("Desfazer"));
    expect(onClick).toHaveBeenCalled();
    act(() => toast.close());
  });
});
