import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { StSidebar, type StSidebarProps } from "@/components/st-sidebar";
import { StNavGroup, type StNavGroupData } from "@/components/st-nav-group";
import {
  SidebarProvider,
  SidebarTrigger,
  type SidebarProviderProps,
} from "@/components/ui/sidebar";
import { expectNoA11yViolations } from "../a11y";

const data: StNavGroupData[] = [
  {
    id: "comercial",
    title: "Comercial",
    items: [
      { title: "Pedidos", icon: "shopping-cart", url: "/pedidos", badge: 4, badgeLabel: "4 pedidos novos" },
      {
        title: "Relatórios",
        icon: "chart-column",
        items: [
          { title: "Vendas por período", icon: "calendar", url: "/relatorios/periodo" },
          { title: "Curva ABC", icon: "chart-column", url: "/relatorios/abc" },
        ],
      },
    ],
  },
  {
    id: "financeiro",
    title: "Financeiro",
    items: [
      { title: "Contas a receber", icon: "wallet", url: "/receber" },
      { title: "Sem link", icon: "circle-help" },
    ],
  },
];

function Harness({
  provider,
  ...props
}: Partial<StSidebarProps> & { provider?: Partial<SidebarProviderProps> }) {
  const [favorites, setFavorites] = useState<string[]>(props.favorites ?? []);
  return (
    <SidebarProvider layout="container" keyboardShortcut={false} {...provider}>
      <StSidebar
        data={data}
        favorites={favorites}
        onClickFavorite={(url) =>
          setFavorites((prev) =>
            prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url],
          )
        }
        {...props}
      />
      <SidebarTrigger />
    </SidebarProvider>
  );
}

describe("StSidebar", () => {
  it("renderiza um <nav> nomeado com os grupos e o item Início", () => {
    render(<Harness />);
    const nav = screen.getByRole("navigation", { name: "Menu principal" });
    expect(within(nav).getByRole("link", { name: "Início" })).toHaveAttribute("href", "/");
    expect(within(nav).getByRole("list", { name: "Comercial" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: /Pedidos/ })).toBeInTheDocument();
  });

  it("navLabel e homeItem={false} personalizam o menu", () => {
    render(<Harness navLabel="Menu do ERP" homeItem={false} />);
    const nav = screen.getByRole("navigation", { name: "Menu do ERP" });
    expect(within(nav).queryByRole("link", { name: "Início" })).not.toBeInTheDocument();
  });

  it("activeUrl marca o item com aria-current e abre o ramo que o contém", () => {
    render(<Harness activeUrl="/relatorios/abc" />);
    const link = screen.getByRole("link", { name: "Curva ABC" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Relatórios" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("link", { name: /Pedidos/ })).not.toHaveAttribute("aria-current");
  });

  it("selo com badgeLabel entra no nome acessível", () => {
    render(<Harness />);
    expect(
      screen.getByRole("link", { name: /^Pedidos\s*,\s*4 pedidos novos$/ }),
    ).toBeInTheDocument();
  });

  it("grupos colapsáveis expõem aria-expanded/aria-controls e alternam", async () => {
    const setOpenGroups = vi.fn();
    const { rerender } = render(
      <Harness openGroups={{}} setOpenGroups={setOpenGroups} />,
    );
    const header = screen.getByRole("button", { name: "Comercial" });
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById(header.getAttribute("aria-controls")!)).not.toBeNull();
    await userEvent.click(header);
    expect(setOpenGroups).toHaveBeenCalled();

    rerender(<Harness openGroups={{ comercial: false }} setOpenGroups={setOpenGroups} />);
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Comercial" })).toHaveAttribute(
        "aria-expanded",
        "false",
      ),
    );
  });

  it("sem openGroups, o estado dos grupos é interno", async () => {
    render(<Harness />);
    const header = screen.getByRole("button", { name: "Financeiro" });
    await userEvent.click(header);
    expect(header).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Contas a receber" })).not.toBeInTheDocument(),
    );
  });

  it("ramos abrem com teclado (Enter e Espaço)", async () => {
    render(<Harness />);
    const branch = screen.getByRole("button", { name: "Relatórios" });
    expect(branch).toHaveAttribute("aria-expanded", "false");
    branch.focus();
    await userEvent.keyboard("{Enter}");
    expect(branch).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Vendas por período" })).toBeInTheDocument();
    await userEvent.keyboard(" ");
    expect(branch).toHaveAttribute("aria-expanded", "false");
  });

  it("onItemClick recebe o item e cancela a navegação nativa", async () => {
    const onItemClick = vi.fn();
    render(<Harness onItemClick={onItemClick} />);
    await userEvent.click(screen.getByRole("link", { name: "Contas a receber" }));
    expect(onItemClick).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Contas a receber", url: "/receber" }),
    );
    await userEvent.click(screen.getByRole("link", { name: "Início" }));
    expect(onItemClick).toHaveBeenLastCalledWith(expect.objectContaining({ url: "/" }));
  });

  it("item sem URL vira <button> acionável por teclado", async () => {
    const onItemClick = vi.fn();
    render(<Harness onItemClick={onItemClick} />);
    const button = screen.getByRole("button", { name: "Sem link" });
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(onItemClick).toHaveBeenCalledWith(expect.objectContaining({ title: "Sem link" }));
  });

  it("Ctrl+clique não chama onItemClick (abre em nova aba)", async () => {
    const onItemClick = vi.fn();
    render(<Harness onItemClick={onItemClick} />);
    const user = userEvent.setup();
    await user.keyboard("{Control>}");
    await user.click(screen.getByRole("link", { name: "Contas a receber" }));
    await user.keyboard("{/Control}");
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("canAccessItem bloqueia o item e chama onAccessDenied", async () => {
    const onItemClick = vi.fn();
    const onAccessDenied = vi.fn();
    render(
      <Harness
        onItemClick={onItemClick}
        data={[
          {
            ...data[1],
            canAccessItem: (item) => item.url !== "/receber",
            onAccessDenied,
          },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole("link", { name: "Contas a receber" }));
    expect(onItemClick).not.toHaveBeenCalled();
    expect(onAccessDenied).toHaveBeenCalledWith(expect.objectContaining({ url: "/receber" }));
  });

  it("favoritos: botão alternável com aria-pressed e grupo Favoritos", async () => {
    render(<Harness showFavoritesGroup />);
    const star = screen.getByRole("button", { name: "Adicionar Contas a receber aos favoritos" });
    expect(star).toHaveAttribute("aria-pressed", "false");
    expect(star).not.toHaveAttribute("tabindex", "-1");

    await userEvent.click(star);
    const favoritesList = await screen.findByRole("list", { name: "Favoritos" });
    expect(within(favoritesList).getByRole("link", { name: "Contas a receber" })).toBeInTheDocument();
    for (const button of screen.getAllByRole("button", {
      name: "Adicionar Contas a receber aos favoritos",
    })) {
      expect(button).toHaveAttribute("aria-pressed", "true");
    }
  });

  it("sem onClickFavorite não mostra botões de favorito", () => {
    render(
      <SidebarProvider layout="container" keyboardShortcut={false}>
        <StSidebar data={data} />
      </SidebarProvider>,
    );
    expect(screen.queryByRole("button", { name: /favoritos/ })).not.toBeInTheDocument();
  });

  it("busca tem label, filtra e anuncia a contagem", async () => {
    const onSearchChange = vi.fn();
    render(<Harness onSearchChange={onSearchChange} />);
    const input = screen.getByRole("searchbox", { name: "Buscar no menu" });
    expect(screen.getByRole("search")).toContainElement(input);
    await userEvent.type(input, "curva");

    const status = screen.getByRole("status");
    await waitFor(() =>
      expect(status).toHaveTextContent("1 item encontrado para “curva”."),
    );
    expect(onSearchChange).toHaveBeenLastCalledWith("curva");
    expect(screen.getByRole("link", { name: "Curva ABC" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Contas a receber" })).not.toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(input).toHaveValue("");
    await waitFor(() => expect(status).toBeEmptyDOMElement());
  });

  it("mostra estado vazio com botão para limpar a busca", async () => {
    render(<Harness />);
    const input = screen.getByRole("searchbox", { name: "Buscar no menu" });
    await userEvent.type(input, "zzzinexistente");
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Nenhum item encontrado para “zzzinexistente”.",
      ),
    );
    const clearButtons = screen.getAllByRole("button", { name: "Limpar busca" });
    await userEvent.click(clearButtons[clearButtons.length - 1]);
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });

  it("Ctrl+K foca a busca e expande a sidebar recolhida", async () => {
    render(<Harness provider={{ defaultOpen: false }} />);
    const searchButton = screen.getByRole("button", { name: "Buscar no menu (Ctrl+K)" });
    expect(searchButton).toHaveAttribute("aria-keyshortcuts", "Control+K Meta+K");
    await userEvent.keyboard("{Control>}k{/Control}");
    const input = await screen.findByRole("searchbox", { name: "Buscar no menu" });
    await waitFor(() => expect(input).toHaveFocus());
  });

  it("searchShortcut={false} e showSearch={false}", async () => {
    const { unmount } = render(<Harness searchShortcut={false} />);
    const input = screen.getByRole("searchbox", { name: "Buscar no menu" });
    expect(input).not.toHaveAttribute("aria-keyshortcuts");
    await userEvent.keyboard("{Control>}k{/Control}");
    expect(input).not.toHaveFocus();
    unmount();

    render(<Harness showSearch={false} />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("modo recolhido: submenu mantém o título como nome acessível e o selo segue acessível", () => {
    render(<Harness provider={{ defaultOpen: false }} />);
    expect(screen.getByRole("button", { name: "Relatórios" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /^Pedidos\s*,\s*4 pedidos novos$/ }),
    ).toBeInTheDocument();
  });

  it("modo recolhido: subitens em popover nomeado que fecha ao navegar", async () => {
    const onItemClick = vi.fn();
    render(<Harness provider={{ defaultOpen: false }} onItemClick={onItemClick} />);
    // Cabeçalhos de grupo somem; listas mantêm o nome do grupo.
    expect(screen.queryByRole("button", { name: "Comercial" })).not.toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Comercial" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Relatórios" }));
    const popover = await screen.findByRole("dialog", { name: "Relatórios" });
    await userEvent.click(within(popover).getByRole("link", { name: "Curva ABC" }));
    expect(onItemClick).toHaveBeenCalledWith(expect.objectContaining({ url: "/relatorios/abc" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Relatórios" })).not.toBeInTheDocument(),
    );
  });

  it("loading mostra esqueletos com aria-busy", () => {
    render(<Harness loading skeletonCount={3} />);
    const nav = screen.getByRole("navigation", { name: "Menu principal" });
    expect(nav).toHaveAttribute("aria-busy", "true");
    expect(nav.querySelectorAll('[data-slot="sidebar-menu-skeleton"]')).toHaveLength(3);
    expect(within(nav).getByText("Carregando menu…")).toBeInTheDocument();
  });

  it("navHeader e navFooter são renderizados", () => {
    render(<Harness navHeader={<span>Minha empresa</span>} navFooter={<span>v1.0</span>} />);
    expect(screen.getByText("Minha empresa")).toBeInTheDocument();
    expect(screen.getByText("v1.0")).toBeInTheDocument();
  });

  it("não tem violações de acessibilidade (expandida, com busca e favoritos)", async () => {
    const { container } = render(
      <Harness activeUrl="/pedidos" favorites={["/receber"]} showFavoritesGroup />,
    );
    await expectNoA11yViolations(container);
  });

  it("não tem violações de acessibilidade (recolhida)", async () => {
    const { container } = render(<Harness provider={{ defaultOpen: false }} />);
    await expectNoA11yViolations(container);
  });
});

describe("StNavGroup isolado", () => {
  it("funciona dentro de um SidebarProvider com isCollapsed=false", async () => {
    const onOpenChange = vi.fn();
    render(
      <SidebarProvider layout="container" keyboardShortcut={false}>
        <StNavGroup
          id="g"
          title="Logística"
          items={[{ title: "Estoque", icon: "package", url: "/estoque" }]}
          open
          onOpenChange={onOpenChange}
        />
      </SidebarProvider>,
    );
    // Sem onItemClick o link navega normalmente (href mantido).
    expect(screen.getByRole("link", { name: "Estoque" })).toHaveAttribute("href", "/estoque");
    await userEvent.click(screen.getByRole("button", { name: "Logística" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("grupo sem itens não renderiza nada", () => {
    const { container } = render(
      <SidebarProvider>
        <StNavGroup id="v" title="Vazio" items={[]} open onOpenChange={() => {}} />
      </SidebarProvider>,
    );
    expect(container.querySelector('[data-slot="st-nav-group"]')).toBeNull();
  });

  it("no mobile, clicar num link fecha o sheet", async () => {
    const user = userEvent.setup();
    render(<Harness provider={{ isMobile: true }} />);
    await user.click(screen.getByRole("button", { name: "Alternar menu lateral" }));
    const link = await screen.findByRole("link", { name: /Pedidos/ });
    link.addEventListener("click", (e) => e.preventDefault());
    await user.click(link);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("recolhida: o item mantém nome acessível igual ao título", () => {
    render(<Harness provider={{ defaultOpen: false }} />);
    expect(screen.getByRole("link", { name: "Contas a receber" })).toBeInTheDocument();
  });
});
