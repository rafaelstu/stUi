import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  StKanban,
  type StKanbanColumn,
  type StKanbanItem,
} from "@/components/st-kanban";
import { expectNoA11yViolations } from "../a11y";

const columns: StKanbanColumn[] = [
  { id: "fazer", title: "A fazer" },
  { id: "andamento", title: "Em andamento", limit: 1 },
  { id: "feito", title: "Concluído" },
];

const items: StKanbanItem[] = [
  { id: 1, columnId: "fazer", title: "Escrever testes", assignee: { name: "Ana Souza" } },
  {
    id: 2,
    columnId: "fazer",
    title: "Revisar contrato",
    tags: [{ label: "Jurídico" }, { label: "Urgente", color: "red" }],
  },
  { id: 3, columnId: "andamento", title: "Integração Pix", highlight: true },
  { id: 4, columnId: "andamento", title: "Corrigir frete" },
];

describe("StKanban", () => {
  it("expõe o quadro, as colunas como regiões e os cards como listas rotuladas", () => {
    render(<StKanban columns={columns} items={items} />);
    expect(screen.getByRole("group", { name: "Quadro kanban" })).toBeInTheDocument();

    const fazer = screen.getByRole("region", { name: "A fazer" });
    const list = within(fazer).getByRole("list", { name: /A fazer.*2 cards/ });
    expect(list.querySelectorAll(":scope > [role=listitem]")).toHaveLength(2);
    expect(screen.getAllByRole("region")).toHaveLength(3);
  });

  it("usa o aria-label informado no quadro", () => {
    render(<StKanban aria-label="Funil de vendas" columns={columns} items={items} />);
    expect(screen.getByRole("group", { name: "Funil de vendas" })).toBeInTheDocument();
  });

  it("mostra o limite (WIP) e avisa quando ele é excedido", () => {
    const { container } = render(<StKanban columns={columns} items={items} />);
    const counts = container.querySelectorAll('[data-slot="kanban-column-count"]');
    expect(counts[0]).toHaveTextContent("2 cards");
    expect(counts[0]).not.toHaveAttribute("data-over-limit");
    expect(counts[1]).toHaveTextContent("2/1 cards, limite de 1, limite excedido");
    expect(counts[1]).toHaveAttribute("data-over-limit");
    expect(
      container.querySelector('[data-slot="kanban-column-highlight-count"]'),
    ).toHaveTextContent("1 em destaque");
  });

  it("renderiza as etiquetas como lista", () => {
    render(<StKanban columns={columns} items={items} />);
    const tags = screen.getByRole("list", { name: "Etiquetas" });
    expect(within(tags).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Jurídico",
      "Urgente",
    ]);
  });

  it("cards arrastáveis têm nome acessível e descrição de papel em pt-BR", () => {
    render(<StKanban columns={columns} items={items} onCardMove={vi.fn()} />);
    const card = screen.getByRole("button", {
      name: "Escrever testes, responsável: Ana Souza",
    });
    expect(card).toHaveAttribute("aria-roledescription", "card arrastável");
    expect(card).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByRole("button", {
        name: "Revisar contrato, etiquetas: Jurídico, Urgente",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Integração Pix, em destaque" }),
    ).toBeInTheDocument();
  });

  it("usa getCardLabel para o nome do card", () => {
    render(
      <StKanban
        columns={columns}
        items={items}
        onCardClick={vi.fn()}
        getCardLabel={(card, column) => `${card.title} (${String(column.title)})`}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Corrigir frete (Em andamento)" }),
    ).toBeInTheDocument();
  });

  it("sem callbacks, os cards não são focáveis", () => {
    render(<StKanban columns={columns} items={items} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("dispara onCardClick no clique, com Enter e com Espaço", async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();
    render(<StKanban columns={columns} items={items} onCardClick={onCardClick} />);
    const card = screen.getByRole("button", { name: /^Integração Pix/ });

    await user.click(card);
    expect(onCardClick).toHaveBeenCalledTimes(1);
    expect(onCardClick.mock.calls[0][0]).toMatchObject({ id: 3 });
    expect(onCardClick.mock.calls[0][1]).toMatchObject({ id: "andamento" });

    card.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onCardClick).toHaveBeenCalledTimes(3);
  });

  it("Enter e duplo clique chamam onCardDoubleClick", async () => {
    const user = userEvent.setup();
    const onCardClick = vi.fn();
    const onCardDoubleClick = vi.fn();
    render(
      <StKanban
        columns={columns}
        items={items}
        onCardClick={onCardClick}
        onCardDoubleClick={onCardDoubleClick}
      />,
    );
    const card = screen.getByRole("button", { name: /^Corrigir frete/ });
    card.focus();
    await user.keyboard("{Enter}");
    expect(onCardDoubleClick).toHaveBeenCalledTimes(1);
    expect(onCardClick).not.toHaveBeenCalled();

    await user.dblClick(card);
    expect(onCardDoubleClick).toHaveBeenCalledTimes(2);
  });

  it("onColumnClick recebe a coluna e os cards", async () => {
    const user = userEvent.setup();
    const onColumnClick = vi.fn();
    render(<StKanban columns={columns} items={items} onColumnClick={onColumnClick} />);
    await user.click(screen.getByRole("button", { name: /^A fazer/ }));
    expect(onColumnClick).toHaveBeenCalledTimes(1);
    const [column, cards] = onColumnClick.mock.calls[0];
    expect(column).toMatchObject({ id: "fazer" });
    expect(cards.map((card: StKanbanItem) => card.id)).toEqual([1, 2]);
  });

  it("com onColumnMove, cada coluna tem uma alça com nome", () => {
    render(<StKanban columns={columns} items={items} onColumnMove={vi.fn()} />);
    const handle = screen.getByRole("button", { name: "Mover a coluna A fazer" });
    expect(handle).toHaveAttribute("aria-roledescription", "coluna arrastável");
    expect(screen.getAllByRole("button", { name: /^Mover a coluna/ })).toHaveLength(3);
  });

  it("anuncia em pt-BR o início e o cancelamento do arrasto por teclado", async () => {
    const user = userEvent.setup();
    const onCardMove = vi.fn();
    render(<StKanban columns={columns} items={items} onCardMove={onCardMove} />);
    const card = screen.getByRole("button", { name: /^Escrever testes/ });
    card.focus();
    await user.keyboard(" ");
    await waitFor(() =>
      expect(
        screen.getByText(
          "Pegou o card Escrever testes, na coluna A fazer, posição 1 de 2.",
        ),
      ).toBeInTheDocument(),
    );
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        screen.getByText(
          "Movimento cancelado: o card Escrever testes voltou para a posição de origem.",
        ),
      ).toBeInTheDocument(),
    );
    expect(onCardMove).not.toHaveBeenCalled();
  });

  it("tem instruções de arrasto em pt-BR ligadas ao card", () => {
    render(<StKanban columns={columns} items={items} onCardMove={vi.fn()} />);
    const card = screen.getByRole("button", { name: /^Escrever testes/ });
    expect(card).toHaveAccessibleDescription(/pressione a barra de espaço/);
  });

  it("mostra emptyContent na coluna sem cards, fora de uma lista", () => {
    render(
      <StKanban columns={columns} items={[]} emptyContent="Nenhum card nesta coluna" />,
    );
    expect(screen.getAllByText("Nenhum card nesta coluna")).toHaveLength(3);
    expect(screen.queryAllByRole("list")).toHaveLength(0);
  });

  it("no loading mostra esqueletos, aria-busy e status", () => {
    const { container } = render(
      <StKanban columns={columns} items={items} loading onCardMove={vi.fn()} />,
    );
    expect(screen.getByRole("group", { name: "Quadro kanban" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    // O dnd-kit também tem uma região `status` própria (anúncios do arrasto).
    expect(screen.getByText("Carregando quadro…")).toHaveAttribute("role", "status");
    expect(container.querySelectorAll('[data-slot="kanban-card-skeleton"]').length).toBeGreaterThan(0);
    expect(screen.queryByText("Escrever testes")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="kanban-column-count"]')).toBeNull();
  });

  it("sem nada focável, o quadro entra na ordem do Tab para a rolagem", () => {
    render(<StKanban columns={columns} items={items} />);
    expect(screen.getByRole("group", { name: "Quadro kanban" })).toHaveAttribute(
      "tabindex",
      "0",
    );
  });

  it("não tem violações de acessibilidade (arrastável)", async () => {
    const { container } = render(
      <StKanban
        columns={columns}
        items={items}
        onCardMove={vi.fn()}
        onColumnMove={vi.fn()}
        onColumnClick={vi.fn()}
      />,
    );
    await expectNoA11yViolations(container);
  });

  it("não tem violações de acessibilidade (somente leitura, vazio e loading)", async () => {
    const { container } = render(
      <>
        <StKanban columns={columns} items={items} />
        <StKanban aria-label="Vazio" columns={columns.slice(0, 1).map((c) => ({ ...c, title: "Vazia" }))} items={[]} emptyContent="Sem cards" />
        <StKanban aria-label="Carregando" columns={columns.slice(0, 1).map((c) => ({ ...c, title: "Carregando" }))} items={items} loading />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
