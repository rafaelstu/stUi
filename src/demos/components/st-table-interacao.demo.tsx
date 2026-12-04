import { useState } from "react";
import type {
  ColumnFiltersState,
  RowSelectionState,
  SortingState,
} from "@tanstack/react-table";
import { Trash2, Copy, Pencil } from "lucide-react";
import { StTable, type StTableRowMove } from "@/components/tables/st-table";
import { DemoGrid, DemoItem, DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import { FUNCIONARIOS, PEDIDOS, PEDIDOS_CURTOS, type Pedido } from "../_shared/data/tabelas";
import {
  TableFrame,
  colunasFuncionario,
  colunasPedidoBasicas,
  colunasPedidoCompletas,
  getFuncionarioId,
  getPedidoId,
  getPedidoLabel,
  pedidoColumnHelper as pedido,
} from "./st-table-shared";

function OrdenacaoControlada() {
  const [sorting, setSorting] = useState<SortingState>([{ id: "valor", desc: true }]);
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={320}>
        <StTable
          data={PEDIDOS}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          caption="Pedidos ordenados"
          manualSorting={false}
          sorting={sorting}
          onSortingChange={setSorting}
          pageSize={20}
        />
      </TableFrame>
      <DemoValue label="sorting" value={sorting} />
    </div>
  );
}

function FiltrosControlados() {
  const [filters, setFilters] = useState<ColumnFiltersState>([]);
  const [global, setGlobal] = useState<string | undefined>("");
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={380}>
        <StTable
          data={PEDIDOS}
          columns={colunasPedidoCompletas}
          getRowId={getPedidoId}
          caption="Pedidos filtráveis"
          manualFiltering={false}
          manualSorting={false}
          showFilters
          showGlobalFilter
          filterDebounceMs={0}
          columnFilters={filters}
          onColumnFiltersChange={setFilters}
          globalFilter={global}
          onGlobalFilterChange={setGlobal}
          pageSize={10}
        />
      </TableFrame>
      <DemoValue label="columnFilters" value={filters} />
      <DemoValue label="globalFilter" value={global ?? ""} />
    </div>
  );
}

function SelecaoDemo({ mode }: { mode: "single" | "multi" }) {
  const [selection, setSelection] = useState<RowSelectionState>({});
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={320}>
        <StTable
          data={PEDIDOS_CURTOS}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          getRowLabel={getPedidoLabel}
          caption={`Seleção ${mode === "multi" ? "múltipla" : "única"}`}
          selectionMode={mode}
          rowSelection={selection}
          onRowSelectionChange={setSelection}
          selectOnRowClick={mode === "single"}
        />
      </TableFrame>
      <DemoValue label="rowSelection" value={Object.keys(selection)} />
    </div>
  );
}

function ReordenarLinhas() {
  const [rows, setRows] = useState<Pedido[]>(PEDIDOS_CURTOS);
  const { log, view } = useDemoLog(3);
  const mover = ({ activeId, overId, position }: StTableRowMove) => {
    setRows((prev) => {
      const from = prev.findIndex((row) => row.id === activeId);
      const without = prev.filter((row) => row.id !== activeId);
      const to = without.findIndex((row) => row.id === overId);
      if (from < 0 || to < 0) return prev;
      without.splice(position === "after" ? to + 1 : to, 0, prev[from]);
      return without;
    });
    log(`${activeId} ${position === "after" ? "depois" : "antes"} de ${overId}`);
  };
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={340}>
        <StTable
          data={rows}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          getRowLabel={getPedidoLabel}
          caption="Linhas reordenáveis"
          enableRowReorder
          onRowReorder={mover}
        />
      </TableFrame>
      {view}
    </div>
  );
}

function AcoesDemo() {
  const { log, view } = useDemoLog(3);
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={320}>
        <StTable
          data={PEDIDOS_CURTOS}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          getRowLabel={getPedidoLabel}
          caption="Pedidos com ações"
          rowActions={(row) => [
            { label: "Editar", icon: <Pencil />, onSelect: () => log(`editar ${row.id}`) },
            { label: "Duplicar", icon: <Copy />, onSelect: () => log(`duplicar ${row.id}`) },
            {
              label: "Excluir",
              icon: <Trash2 />,
              destructive: true,
              disabled: row.status === "pago",
              onSelect: () => log(`excluir ${row.id}`),
            },
          ]}
        />
      </TableFrame>
      {view}
    </div>
  );
}

const colunasExpansao = [
  pedido.accessor("id", { header: "Pedido", meta: { width: 110 } }),
  pedido.accessor("cliente", { header: "Cliente" }),
  pedido.accessor("email", { header: "E-mail" }),
];

export default defineDemo({
  id: "st-table-interacao",
  title: "StTable — ordenação, filtros, seleção e ações",
  category: "Tabelas",
  description:
    "Ordenação e filtros client-side (e controlados), seleção única/múltipla, expansão de linhas, reordenação, fixação de colunas e ações por linha.",
  components: ["StTable"],
  keywords: ["ordenar", "sort", "filtro", "filter", "seleção", "checkbox", "expandir", "arrastar", "ações", "menu"],
  sections: [
    {
      id: "ordenacao",
      title: "Ordenação client-side",
      description:
        "`manualSorting={false}` deixa o TanStack ordenar. Clique no cabeçalho (ou Enter) para alternar asc/desc/nenhuma.",
      props: ["manualSorting", "sorting", "onSortingChange"],
      render: () => <OrdenacaoControlada />,
    },
    {
      id: "filtros",
      title: "Filtros por coluna e global",
      description:
        "Linha de filtros (`showFilters`) e busca global. O filtro padrão `includesText` ignora caixa e acentos; `meta.filter` permite filtros customizados (Status).",
      props: ["showFilters", "showGlobalFilter", "manualFiltering", "columnFilters", "globalFilter", "filterDebounceMs"],
      render: () => <FiltrosControlados />,
    },
    {
      id: "selecao-multipla",
      title: "Seleção múltipla",
      description: "Checkbox por linha e \"Selecionar todas as linhas\" no cabeçalho.",
      props: ["selectionMode=\"multi\"", "rowSelection", "onRowSelectionChange", "getRowLabel"],
      render: () => <SelecaoDemo mode="multi" />,
    },
    {
      id: "selecao-unica",
      title: "Seleção única (clique na linha)",
      props: ["selectionMode=\"single\"", "selectOnRowClick"],
      render: () => <SelecaoDemo mode="single" />,
    },
    {
      id: "paginacao",
      title: "Paginação",
      description: "Paginação numerada com reticências, seletor de linhas por página e anúncios para leitores de tela.",
      props: ["pageSize", "showPagination", "pageSizeOptions"],
      render: () => (
        <DemoGrid cols={1}>
          <DemoItem label="pageSize=8, opções [8, 16, 32]">
            <TableFrame height={400}>
              <StTable
                data={PEDIDOS}
                columns={colunasPedidoBasicas}
                getRowId={getPedidoId}
                caption="Pedidos paginados"
                pageSize={8}
                pageSizeOptions={[8, 16, 32]}
              />
            </TableFrame>
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "expansao",
      title: "Expansão de linha",
      description: "`getRowCanExpand` + `expandedComponent` (botão com aria-expanded/aria-controls).",
      props: ["getRowCanExpand", "expandedComponent", "expandedContext"],
      render: () => (
        <TableFrame height={340}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasExpansao}
            getRowId={getPedidoId}
            getRowLabel={getPedidoLabel}
            caption="Pedidos com detalhes"
            getRowCanExpand={() => true}
            expandedContext={{ moeda: "BRL" }}
            expandedComponent={({ row, collapse, context }) => (
              <div className="flex items-center justify-between gap-3 p-3 text-sm">
                <span>
                  {row.cliente} — {row.itens} itens em {row.cidade}/{row.uf} ({context?.moeda}).
                </span>
                <button type="button" className="rounded border px-2 py-1 text-xs" onClick={collapse}>
                  Recolher
                </button>
              </div>
            )}
          />
        </TableFrame>
      ),
    },
    {
      id: "reordenar-linhas",
      title: "Reordenar linhas",
      description: "Arraste pela alça (ou use o teclado: Espaço, setas, Espaço). Anúncios em pt-BR.",
      props: ["enableRowReorder", "onRowReorder"],
      render: () => <ReordenarLinhas />,
    },
    {
      id: "colunas",
      title: "Reordenar, redimensionar, fixar e ocultar colunas",
      description: "Menu do cabeçalho com fixar à esquerda/direita e ocultar; separador de resize ajustável por setas.",
      props: ["enableColumnReorder", "enableColumnResize", "enableColumnPinning", "enableColumnHiding", "showColumnVisibility", "meta.pinned"],
      render: () => (
        <TableFrame height={360}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasPedidoCompletas}
            getRowId={getPedidoId}
            caption="Pedidos com colunas configuráveis"
            enableColumnReorder
            enableColumnResize
            enableColumnPinning
            enableColumnHiding
            showColumnVisibility
          />
        </TableFrame>
      ),
    },
    {
      id: "fixar-linhas",
      title: "Fixar linhas",
      props: ["enableRowPinning"],
      render: () => (
        <TableFrame height={340}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasPedidoBasicas}
            getRowId={getPedidoId}
            getRowLabel={getPedidoLabel}
            caption="Linhas fixáveis"
            enableRowPinning
          />
        </TableFrame>
      ),
    },
    {
      id: "acoes",
      title: "Ações por linha",
      description: "`rowActions` abre um menu (role=menu) com ícones decorativos, itens desabilitados e destrutivos.",
      props: ["rowActions", "getRowLabel"],
      render: () => <AcoesDemo />,
    },
    {
      id: "selecao-celulas",
      title: "Seleção de células",
      props: ["enableCellSelection"],
      render: () => (
        <TableFrame height={320}>
          <StTable
            data={FUNCIONARIOS.slice(0, 8)}
            columns={colunasFuncionario}
            getRowId={getFuncionarioId}
            caption="Funcionários (células selecionáveis)"
            enableCellSelection
          />
        </TableFrame>
      ),
    },
  ],
});
