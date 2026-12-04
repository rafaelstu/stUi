import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  type SidebarProviderProps,
} from "@/components/ui/sidebar";
import { expectNoA11yViolations } from "../a11y";

function Example({
  collapsible = "icon",
  ...providerProps
}: Partial<SidebarProviderProps> & {
  collapsible?: "offcanvas" | "icon" | "none";
}) {
  return (
    <SidebarProvider layout="container" {...providerProps}>
      <Sidebar collapsible={collapsible}>
        <SidebarContent>
          <nav aria-label="Menu de teste">
            <SidebarGroup>
              <SidebarGroupLabel>Geral</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive render={<a href="/painel" />}>
                    <span>Painel</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<a href="/agenda" />}>
                    <span>Agenda</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton isActive href="/agenda/hoje">
                        <span>Hoje</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </nav>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        <p>Conteúdo</p>
      </SidebarInset>
    </SidebarProvider>
  );
}

const getSidebar = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="sidebar"]')!;

describe("Sidebar (primitivo)", () => {
  it("gatilho tem nome acessível, aria-expanded e aria-controls", async () => {
    const { container } = render(<Example />);
    const trigger = screen.getByRole("button", { name: "Alternar menu lateral" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Control+B Meta+B");

    const controlled = document.getElementById(trigger.getAttribute("aria-controls")!);
    expect(controlled).toHaveAttribute("data-slot", "sidebar-inner");

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(getSidebar(container)).toHaveAttribute("data-state", "collapsed");
    expect(getSidebar(container)).toHaveAttribute("data-collapsible", "icon");
  });

  it("modo controlado chama onOpenChange sem mudar sozinho", async () => {
    const onOpenChange = vi.fn();
    render(<Example open onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Alternar menu lateral" });
    await userEvent.click(trigger);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("começa recolhida com defaultOpen={false}", () => {
    const { container } = render(<Example defaultOpen={false} />);
    expect(getSidebar(container)).toHaveAttribute("data-state", "collapsed");
  });

  it("Ctrl+B / ⌘+B alternam o estado (sem diferenciar maiúsculas)", () => {
    const { container } = render(<Example />);
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(getSidebar(container)).toHaveAttribute("data-state", "collapsed");
    fireEvent.keyDown(window, { key: "B", metaKey: true });
    expect(getSidebar(container)).toHaveAttribute("data-state", "expanded");
    // Com Shift/Alt não dispara.
    fireEvent.keyDown(window, { key: "b", ctrlKey: true, shiftKey: true });
    expect(getSidebar(container)).toHaveAttribute("data-state", "expanded");
  });

  it("keyboardShortcut={false} desliga o atalho e o aria-keyshortcuts", () => {
    const { container } = render(<Example keyboardShortcut={false} />);
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(getSidebar(container)).toHaveAttribute("data-state", "expanded");
    expect(
      screen.getByRole("button", { name: "Alternar menu lateral" }),
    ).not.toHaveAttribute("aria-keyshortcuts");
  });

  it("aceita atalho personalizado", () => {
    const { container } = render(<Example keyboardShortcut="m" />);
    fireEvent.keyDown(window, { key: "m", ctrlKey: true });
    expect(getSidebar(container)).toHaveAttribute("data-state", "collapsed");
  });

  it("item ativo recebe aria-current='page' e data-active", () => {
    render(<Example />);
    const painel = screen.getByRole("link", { name: "Painel" });
    expect(painel).toHaveAttribute("aria-current", "page");
    expect(painel).toHaveAttribute("data-active");
    expect(screen.getByRole("link", { name: "Agenda" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("link", { name: "Hoje" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("SidebarInset vira <div> no layout container e <main> no viewport", () => {
    const { container, unmount } = render(<Example />);
    expect(container.querySelector('[data-slot="sidebar-inset"]')!.tagName).toBe("DIV");
    unmount();

    const viewport = render(
      <SidebarProvider>
        <SidebarInset>Conteúdo</SidebarInset>
      </SidebarProvider>,
    );
    expect(screen.getByRole("main")).toHaveTextContent("Conteúdo");
    viewport.unmount();

    render(
      <SidebarProvider layout="container">
        <SidebarInset as="section" aria-label="Área">
          x
        </SidebarInset>
      </SidebarProvider>,
    );
    expect(screen.getByRole("region", { name: "Área" }).tagName).toBe("SECTION");
  });

  it("offcanvas recolhida esconde os filhos do Tab", async () => {
    const { container } = render(<Example collapsible="offcanvas" />);
    await userEvent.click(screen.getByRole("button", { name: "Alternar menu lateral" }));
    const inner = container.querySelector('[data-slot="sidebar-inner"]')!;
    expect(inner.className).toContain("invisible");
  });

  it("isMobile força o sheet mobile com título acessível e devolve o foco ao fechar", async () => {
    render(<Example isMobile />);
    const trigger = screen.getByRole("button", { name: "Alternar menu lateral" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");

    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Menu de navegação" });
    expect(dialog).toHaveAttribute("data-mobile", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(trigger.getAttribute("aria-controls")!)).not.toBeNull();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("mobileTitle personaliza o nome do sheet", async () => {
    render(
      <SidebarProvider isMobile defaultOpen>
        <Sidebar mobileTitle="Navegação da loja">
          <SidebarContent>conteúdo</SidebarContent>
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Alternar menu lateral" }));
    expect(
      await screen.findByRole("dialog", { name: "Navegação da loja" }),
    ).toBeInTheDocument();
  });

  it("SidebarMenuButton com tooltip mantém o nome acessível do conteúdo", () => {
    render(
      <SidebarProvider defaultOpen={false} layout="container">
        <Sidebar collapsible="icon">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Configurações" aria-label="Configurações">
                <svg aria-hidden="true" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>,
    );
    expect(screen.getByRole("button", { name: "Configurações" })).toBeInTheDocument();
  });

  it("SidebarMenuSkeleton renderiza ícone opcional", () => {
    const { container } = render(
      <SidebarProvider>
        <SidebarMenuSkeleton showIcon />
      </SidebarProvider>,
    );
    expect(container.querySelector('[data-sidebar="menu-skeleton-icon"]')).not.toBeNull();
  });

  it("useSidebar fora do provider lança erro claro", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<SidebarTrigger />)).toThrow(/StSidebarProvider/);
    spy.mockRestore();
  });

  it("não tem violações de acessibilidade", async () => {
    const { container } = render(<Example />);
    await expectNoA11yViolations(container);
  });
});

describe("Sidebar no layout container (largura do wrapper)", () => {
  function mockResizeObserver(width: number) {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        cb: (entries: unknown[]) => void;
        constructor(cb: (entries: unknown[]) => void) {
          this.cb = cb;
        }
        observe() {
          this.cb([{ contentRect: { width } }]);
        }
        unobserve() {}
        disconnect() {}
      },
    );
  }
  afterEach(() => vi.unstubAllGlobals());

  it("400px: modo mobile, sheet aberto dentro do wrapper", async () => {
    mockResizeObserver(400);
    const { container } = render(<Example />);
    expect(container.querySelector('[data-slot="sidebar"]')).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Alternar menu lateral" }));
    const sheet = await screen.findByRole("dialog");
    expect(container.querySelector('[data-slot="sidebar-wrapper"]')).toContainElement(sheet);
  });

  it("1200px: modo desktop, sem sheet", () => {
    mockResizeObserver(1200);
    const { container } = render(<Example />);
    expect(getSidebar(container)).toHaveAttribute("data-state", "expanded");
    expect(getSidebar(container)).not.toHaveAttribute("data-mobile");
  });
});
