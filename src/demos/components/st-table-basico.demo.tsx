import { StTable, type StTableColumnDef } from "@/components/tables/st-table";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import {
  FUNCIONARIOS,
  PEDIDOS,
  PEDIDOS_CURTOS,
  formatarMoeda,
  type Funcionario,
  type Pedido,
} from "../_shared/data/tabelas";
import {
  TableFrame,
  colunasFuncionario,
  colunasPedidoBasicas,
  colunasPedidoCompletas,
  funcionarioColumnHelper as funcionario,
  getFuncionarioId,
  getPedidoId,
  getPedidoLabel,
  pedidoColumnHelper as pedido,
  pedidoTone,
} from "./st-table-shared";

const colunasAgrupadas: StTableColumnDef<Pedido>[] = [
  pedido.accessor("id", { header: "Pedido", meta: { width: 110 } }),
  pedido.group({
    id: "cliente-grupo",
    header: "Cliente",
    columns: [
      pedido.accessor("cliente", { header: "Nome" }),
      pedido.accessor("cidade", { header: "Cidade" }),
      pedido.accessor("uf", { header: "UF", meta: { align: "center" } }),
    ] as StTableColumnDef<Pedido>[],
  }),
  pedido.group({
    id: "financeiro",
    header: "Financeiro",
    columns: [
      pedido.accessor("itens", { header: "Itens", meta: { align: "right", numeric: true } }),
      pedido.accessor("valor", {
        header: "Valor",
        cell: (info) => formatarMoeda(info.getValue()),
        meta: { align: "right", numeric: true },
      }),
    ] as StTableColumnDef<Pedido>[],
  }),
];

const colunasComRodape: StTableColumnDef<Funcionario>[] = [
  funcionario.accessor("nome", { header: "Nome", footer: () => "Folha mensal" }),
  funcionario.accessor("departamento", { header: "Departamento" }),
  funcionario.accessor("salario", {
    header: "Salário",
    cell: (info) => formatarMoeda(info.getValue()),
    meta: { align: "right", numeric: true, sum: true },
  }),
  funcionario.accessor("ativo", {
    header: "Ativos",
    cell: (info) => (info.getValue() ? "Sim" : "Não"),
    footer: ({ table }) =>
      `${table.getCoreRowModel().rows.filter((row) => row.original.ativo).length} ativos`,
  }),
];

function CliqueDemo() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <TableFrame height={300}>
        <StTable
          data={PEDIDOS_CURTOS}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          getRowLabel={getPedidoLabel}
          caption="Pedidos clicáveis: Enter ou clique abre o pedido"
          onRowClick={(row) => log(`clique em ${row.id} (${row.cliente})`)}
          onRowDoubleClick={(row) => log(`duplo clique em ${row.id}`)}
        />
      </TableFrame>
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-table-basico",
  title: "StTable — básico",
  category: "Tabelas",
  description:
    "Tabela de dados (TanStack Table v9) com metadados de coluna, grupos de cabeçalho, rodapé com somas, tons de linha e eventos de clique.",
  components: ["StTable", "createStColumnHelper"],
  keywords: ["tabela", "table", "grid", "dados", "colunas", "datatable", "tanstack"],
  sections: [
    {
      id: "simples",
      title: "Tabela simples",
      description:
        "Somente `data`, `columns` e `getRowId`. A legenda (`caption`) fica oculta visualmente mas é lida por leitores de tela.",
      props: ["data", "columns", "getRowId", "caption"],
      render: () => (
        <TableFrame height={320}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasPedidoBasicas}
            getRowId={getPedidoId}
            caption="Últimos pedidos"
          />
        </TableFrame>
      ),
      code: `const col = createStColumnHelper<Pedido>();
const columns = [
  col.accessor("cliente", { header: "Cliente" }),
  col.accessor("valor", { header: "Valor", meta: { align: "right", numeric: true } }),
];
<StTable data={pedidos} columns={columns} getRowId={(p) => p.id} caption="Últimos pedidos" />`,
    },
    {
      id: "legenda-visivel",
      title: "Legenda visível",
      props: ["caption", "showCaption"],
      render: () => (
        <TableFrame height={300}>
          <StTable
            data={PEDIDOS_CURTOS.slice(0, 4)}
            columns={colunasPedidoBasicas}
            getRowId={getPedidoId}
            caption="Pedidos da semana — valores em reais"
            showCaption
          />
        </TableFrame>
      ),
    },
    {
      id: "metadados-coluna",
      title: "Metadados de coluna",
      description:
        "`meta.width`, `meta.align`, `meta.numeric` (fonte mono + tabular-nums) e `meta.label` (nome usado em menus e leitores de tela).",
      props: ["meta.width", "meta.align", "meta.numeric", "meta.label"],
      render: () => (
        <TableFrame height={340}>
          <StTable
            data={FUNCIONARIOS.slice(0, 8)}
            columns={colunasFuncionario}
            getRowId={getFuncionarioId}
            caption="Funcionários"
          />
        </TableFrame>
      ),
    },
    {
      id: "grupos-cabecalho",
      title: "Grupos de cabeçalho",
      description: "Colunas agrupadas com `columnHelper.group` (cabeçalhos com `scope=\"colgroup\"`).",
      props: ["columns (group)"],
      render: () => (
        <TableFrame height={340}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasAgrupadas}
            getRowId={getPedidoId}
            caption="Pedidos com cabeçalhos agrupados"
          />
        </TableFrame>
      ),
    },
    {
      id: "rodape-somas",
      title: "Rodapé com somas",
      description:
        "`meta.sum` soma a coluna e formata com o próprio `cell`; `footer` define um rodapé customizado. O rodapé fica fixo no fim da área rolável.",
      props: ["meta.sum", "footer"],
      render: () => (
        <TableFrame height={360}>
          <StTable
            data={FUNCIONARIOS}
            columns={colunasComRodape}
            getRowId={getFuncionarioId}
            caption="Folha de pagamento"
          />
        </TableFrame>
      ),
    },
    {
      id: "rodape-automatico",
      title: "Soma automática em várias colunas",
      props: ["meta.sum"],
      render: () => (
        <TableFrame height={360}>
          <StTable
            data={PEDIDOS.slice(0, 15)}
            columns={colunasPedidoCompletas}
            getRowId={getPedidoId}
            caption="Pedidos com totais de itens e valor"
          />
        </TableFrame>
      ),
    },
    {
      id: "tons-linha",
      title: "Tons de linha",
      description:
        "`getRowTone` colore a linha (success, warning, danger, info, muted). O status também aparece em texto: cor nunca é a única informação.",
      props: ["getRowTone"],
      render: () => (
        <TableFrame height={340}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasPedidoBasicas}
            getRowId={getPedidoId}
            getRowTone={pedidoTone}
            caption="Pedidos coloridos por status"
          />
        </TableFrame>
      ),
    },
    {
      id: "tons-todos",
      title: "Todos os tons",
      props: ['getRowTone="success|warning|danger|info|muted"'],
      render: () => {
        const tons = ["success", "warning", "danger", "info", "muted", null] as const;
        return (
          <TableFrame height={320}>
            <StTable
              data={PEDIDOS_CURTOS.slice(0, 6)}
              columns={colunasPedidoBasicas}
              getRowId={getPedidoId}
              getRowTone={(_row, index) => tons[index % tons.length]}
              caption="Demonstração de todos os tons"
            />
          </TableFrame>
        );
      },
    },
    {
      id: "classe-linha",
      title: "Classe por linha",
      props: ["getRowClassName"],
      render: () => (
        <TableFrame height={320}>
          <StTable
            data={PEDIDOS_CURTOS}
            columns={colunasPedidoBasicas}
            getRowId={getPedidoId}
            getRowClassName={(row) => (row.valor > 1500 ? "font-semibold" : undefined)}
            caption="Pedidos acima de R$ 1.500 em negrito"
          />
        </TableFrame>
      ),
    },
    {
      id: "eventos-clique",
      title: "Clique e duplo clique na linha",
      description:
        "Com `onRowClick`, a linha recebe foco (Tab) e responde a Enter/Espaço — alternativa de teclado ao clique.",
      props: ["onRowClick", "onRowDoubleClick", "getRowLabel"],
      render: () => <CliqueDemo />,
    },
    {
      id: "status-barra",
      title: "Barra de status",
      description:
        "`statusContent`: `true` (total padrão), texto/JSX, função com contexto ou `false` para ocultar.",
      props: ["statusContent", "totalCount"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="statusContent={true} + totalCount">
            <TableFrame height={240}>
              <StTable
                data={PEDIDOS_CURTOS.slice(0, 3)}
                columns={colunasPedidoBasicas}
                getRowId={getPedidoId}
                totalCount={1284}
                caption="Total vindo do servidor"
              />
            </TableFrame>
          </DemoItem>
          <DemoItem label="função">
            <TableFrame height={240}>
              <StTable
                data={PEDIDOS_CURTOS.slice(0, 3)}
                columns={colunasPedidoBasicas}
                getRowId={getPedidoId}
                caption="Total calculado"
                statusContent={({ rows }) => (
                  <span>
                    Soma: <strong>{formatarMoeda(rows.reduce((acc, row) => acc + row.valor, 0))}</strong>
                  </span>
                )}
              />
            </TableFrame>
          </DemoItem>
          <DemoItem label="texto">
            <TableFrame height={240}>
              <StTable
                data={PEDIDOS_CURTOS.slice(0, 3)}
                columns={colunasPedidoBasicas}
                getRowId={getPedidoId}
                caption="Status em texto"
                statusContent="Atualizado há 5 minutos"
              />
            </TableFrame>
          </DemoItem>
          <DemoItem label="statusContent={false}">
            <TableFrame height={240}>
              <StTable
                data={PEDIDOS_CURTOS.slice(0, 3)}
                columns={colunasPedidoBasicas}
                getRowId={getPedidoId}
                caption="Sem barra de status"
                statusContent={false}
              />
            </TableFrame>
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "altura",
      title: "Altura fixa e rolagem",
      description: "`height` limita a área; cabeçalho e rodapé ficam fixos (sticky) durante a rolagem.",
      props: ["height", "className"],
      render: () => (
        <div className="overflow-hidden rounded-lg border">
          <StTable
            data={PEDIDOS}
            columns={colunasPedidoCompletas}
            getRowId={getPedidoId}
            height={300}
            caption="60 pedidos com rolagem"
          />
        </div>
      ),
    },
  ],
});
