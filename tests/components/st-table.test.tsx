import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createStColumnHelper, StTable, type StTableColumnDef } from "@/components/tables/st-table";
import { expectNoA11yViolations } from "../a11y";

type Linha = { id: string; nome: string; cidade: string; qtd: number };

const col = createStColumnHelper<Linha>();
const columns: StTableColumnDef<Linha>[] = [
  col.accessor("nome", { header: "Nome" }),
  col.accessor("cidade", { header: "Cidade" }),
  col.accessor("qtd", { header: "Qtd", meta: { numeric: true } }),
];

const data: Linha[] = [
  { id: "1", nome: "Ana", cidade: "São Paulo", qtd: 12 },
  { id: "2", nome: "Bruno", cidade: "Curitiba", qtd: 5 },
  { id: "3", nome: "Carla", cidade: "Salvador", qtd: 120 },
  { id: "4", nome: "Diego", cidade: "Recife", qtd: 7 },
  { id: "5", nome: "Eva", cidade: "Belém", qtd: 31 },
];

const getRowId = (row: Linha) => row.id;

/** Nomes (1ª coluna) na ordem renderizada. */
const nomes = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).queryAllByRole("cell")[0]?.textContent)
    .filter(Boolean);

describe("StTable", () => {
  it("renderiza tabela com legenda, cabeçalhos e linhas", async () => {
    const { container } = render(
      <StTable data={data} columns={columns} getRowId={getRowId} caption="Pessoas" />,
    );
    expect(screen.getByRole("table", { name: "Pessoas" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(
      expect.arrayContaining(["Nome", "Cidade", "Qtd"]),
    );
    expect(screen.getByText("Carla")).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("mostra mensagem de vazio", () => {
    render(<StTable data={[]} columns={columns} getRowId={getRowId} caption="Vazia" emptyMessage="Nada aqui" />);
    expect(screen.getByText("Nada aqui")).toBeInTheDocument();
  });

  it("mostra o erro com role=alert", () => {
    render(<StTable data={data} columns={columns} getRowId={getRowId} caption="Erro" error="Falhou" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Falhou");
  });

  it("marca aria-busy ao carregar", () => {
    const { container } = render(
      <StTable data={[]} columns={columns} getRowId={getRowId} caption="Carregando" loading />,
    );
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  });

  it("ordena client-side pelo cabeçalho e atualiza aria-sort", async () => {
    const user = userEvent.setup();
    render(<StTable data={data} columns={columns} getRowId={getRowId} caption="Ordenar" manualSorting={false} />);
    const header = screen.getByRole("columnheader", { name: /Qtd/ });
    expect(header).toHaveAttribute("aria-sort", "none");
    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "ascending");
    expect(nomes()).toEqual(["Bruno", "Diego", "Ana", "Eva", "Carla"]);
    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
    expect(nomes()[0]).toBe("Carla");
  });

  it("ordena pelo teclado (Enter)", async () => {
    const user = userEvent.setup();
    render(<StTable data={data} columns={columns} getRowId={getRowId} caption="Teclado" manualSorting={false} />);
    const botao = within(screen.getByRole("columnheader", { name: /Nome/ })).getByRole("button");
    botao.focus();
    await user.keyboard("{Enter}{Enter}");
    expect(nomes()[0]).toBe("Eva");
  });

  it("filtra por texto ignorando acentos/caixa e tratando números como texto", async () => {
    const user = userEvent.setup();
    render(
      <StTable
        data={data}
        columns={columns}
        getRowId={getRowId}
        caption="Filtro"
        manualFiltering={false}
        showFilters
        filterDebounceMs={0}
      />,
    );
    await user.type(screen.getByLabelText("Filtrar coluna Cidade"), "sao");
    await waitFor(() => expect(nomes()).toEqual(["Ana"]));
    await user.clear(screen.getByLabelText("Filtrar coluna Cidade"));
    await user.type(screen.getByLabelText("Filtrar coluna Qtd"), "12");
    // "12" casa 12 e 120 (e não vira o intervalo [1, 2])
    await waitFor(() => expect(nomes()).toEqual(["Ana", "Carla"]));
  });

  it("filtro global", async () => {
    const user = userEvent.setup();
    render(
      <StTable
        data={data}
        columns={columns}
        getRowId={getRowId}
        caption="Global"
        manualFiltering={false}
        showGlobalFilter
        filterDebounceMs={0}
      />,
    );
    await user.type(screen.getByRole("searchbox", { name: "Buscar na tabela" }), "belem");
    await waitFor(() => expect(nomes()).toEqual(["Eva"]));
  });

  it("seleção múltipla: linha e selecionar todas", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Controlada() {
      const [selection, setSelection] = useState({});
      return (
        <StTable
          data={data}
          columns={columns}
          getRowId={getRowId}
          caption="Seleção"
          selectionMode="multi"
          rowSelection={selection}
          onRowSelectionChange={(updater) => {
            onChange(updater);
            setSelection(updater);
          }}
        />
      );
    }
    const { container } = render(<Controlada />);
    await user.click(screen.getByRole("checkbox", { name: "Selecionar linha Ana" }));
    expect(onChange).toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Selecionar linha Ana" })).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: /Selecionar todas as linhas/ }));
    for (const row of data) {
      expect(screen.getByRole("checkbox", { name: `Selecionar linha ${row.nome}` })).toBeChecked();
    }
    await expectNoA11yViolations(container);
  });

  it("paginação numerada: navega e marca aria-current", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <StTable data={data} columns={columns} getRowId={getRowId} caption="Paginada" pageSize={2} pageSizeOptions={[2, 5]} />,
    );
    const nav = screen.getByRole("navigation", { name: "Paginação da tabela" });
    expect(nomes()).toEqual(["Ana", "Bruno"]);
    expect(within(nav).getByRole("button", { name: "Página 1" })).toHaveAttribute("aria-current", "page");
    await user.click(within(nav).getByRole("button", { name: "Próxima página" }));
    expect(nomes()).toEqual(["Carla", "Diego"]);
    expect(within(nav).getByRole("button", { name: "Página 2" })).toHaveAttribute("aria-current", "page");
    await user.click(within(nav).getByRole("button", { name: "Última página" }));
    expect(nomes()).toEqual(["Eva"]);
    await user.click(within(nav).getByRole("button", { name: "Primeira página" }));
    expect(nomes()).toEqual(["Ana", "Bruno"]);
    await expectNoA11yViolations(container);
  });

  it("a escolha em Linhas por página não é desfeita pela prop pageSize", async () => {
    const user = userEvent.setup();
    const muitas = Array.from({ length: 25 }, (_, i) => ({ id: String(i), nome: `N${i}`, cidade: "X", qtd: i }));
    render(
      <StTable data={muitas} columns={columns} getRowId={getRowId} caption="Tam" pageSize={6} pageSizeOptions={[3, 6, 10]} />,
    );
    const select = screen.getByRole("combobox", { name: /Linhas por página/ });
    await user.selectOptions(select, "10");
    expect(select).toHaveValue("10");
    expect(nomes()).toHaveLength(10);
  });

  it("clique e Enter na linha chamam onRowClick", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<StTable data={data} columns={columns} getRowId={getRowId} caption="Clique" onRowClick={onRowClick} />);
    await user.click(screen.getByText("Bruno"));
    expect(onRowClick).toHaveBeenLastCalledWith(data[1]);
    const linha = screen.getByText("Diego").closest("tr") as HTMLElement;
    linha.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(data[3]);
  });

  it("com seleção de célula, a linha não é focável e Enter na célula chama onRowClick", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(<StTable data={data} columns={columns} getRowId={getRowId} caption="Cel" onRowClick={onRowClick} enableCellSelection />);
    const celula = screen.getByText("Diego");
    expect(celula.closest("tr")).not.toHaveAttribute("tabindex");
    celula.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenLastCalledWith(data[3]);
  });

  it("expande a linha com aria-expanded/aria-controls", async () => {
    const user = userEvent.setup();
    render(
      <StTable
        data={data}
        columns={columns}
        getRowId={getRowId}
        caption="Expansão"
        getRowCanExpand={() => true}
        expandedComponent={({ row }) => <p>Detalhe de {row.nome}</p>}
      />,
    );
    const botao = screen.getByRole("button", { name: /Detalhes da linha Ana/ });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    await user.click(botao);
    expect(botao).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Detalhe de Ana")).toBeInTheDocument();
    expect(document.getElementById(botao.getAttribute("aria-controls") as string)).not.toBeNull();
  });

  it("ações da linha abrem um menu e disparam onSelect", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <StTable
        data={data}
        columns={columns}
        getRowId={getRowId}
        caption="Ações"
        rowActions={() => [{ label: "Arquivar", onSelect }]}
      />,
    );
    await user.click(screen.getAllByRole("button", { name: /Ações da linha/ })[0]);
    await user.click(await screen.findByRole("menuitem", { name: "Arquivar" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("virtualizado não renderiza todas as linhas", () => {
    const muitas = Array.from({ length: 1000 }, (_, i) => ({ id: String(i), nome: `N${i}`, cidade: "X", qtd: i }));
    render(<StTable data={muitas} columns={columns} getRowId={getRowId} caption="Virtual" virtualized height={300} />);
    expect(screen.getAllByRole("row").length).toBeLessThan(1000);
  });
});
