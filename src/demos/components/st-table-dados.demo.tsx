import { useEffect, useState } from "react";
import { StTable } from "@/components/tables/st-table";
import { DemoGrid, DemoItem, DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import { PEDIDOS, esperar, gerarPedidos, type Pedido } from "../_shared/data/tabelas";
import {
  TableFrame,
  colunasPedidoBasicas,
  colunasPedidoCompletas,
  getPedidoId,
} from "./st-table-shared";

const PEDIDOS_GRANDE = gerarPedidos(10000, 99);

function CarregamentoInfinito() {
  const [rows, setRows] = useState<Pedido[]>(() => PEDIDOS.slice(0, 15));
  const [carregando, setCarregando] = useState(false);
  const carregarMais = async () => {
    setCarregando(true);
    await esperar(800);
    setRows((prev) => PEDIDOS.slice(0, Math.min(prev.length + 15, PEDIDOS.length)));
    setCarregando(false);
  };
  return (
    <TableFrame height={320}>
      <StTable
        data={rows}
        columns={colunasPedidoBasicas}
        getRowId={getPedidoId}
        caption="Pedidos com carregamento incremental"
        pagination={{ hasNextPage: rows.length < PEDIDOS.length, isLoadingMore: carregando, loadMore: carregarMais }}
        totalCount={PEDIDOS.length}
      />
    </TableFrame>
  );
}

function ErroDemo() {
  const [erro, setErro] = useState(true);
  return (
    <TableFrame height={260}>
      <StTable
        data={erro ? [] : PEDIDOS.slice(0, 5)}
        columns={colunasPedidoBasicas}
        getRowId={getPedidoId}
        caption="Pedidos (erro)"
        error={
          erro ? (
            <div className="flex flex-col items-center gap-2">
              <span>Não foi possível carregar os pedidos.</span>
              <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => setErro(false)}>
                Tentar novamente
              </button>
            </div>
          ) : undefined
        }
      />
    </TableFrame>
  );
}

function LoadingAlternado() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const id = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(id);
  }, [loading]);
  return (
    <div className="flex flex-col gap-3">
      <DemoRow>
        <button type="button" className="rounded border px-2 py-1 text-xs" onClick={() => setLoading(true)}>
          Recarregar
        </button>
      </DemoRow>
      <TableFrame height={280}>
        <StTable
          data={PEDIDOS.slice(0, 6)}
          columns={colunasPedidoBasicas}
          getRowId={getPedidoId}
          caption="Pedidos (carregando)"
          loading={loading}
        />
      </TableFrame>
    </div>
  );
}

export default defineDemo({
  id: "st-table-dados",
  title: "StTable — grandes volumes e estados",
  category: "Tabelas",
  description: "Virtualização de 10.000 linhas, carregamento incremental e estados de loading, vazio e erro.",
  components: ["StTable"],
  keywords: ["virtualização", "virtual", "10000", "loading", "vazio", "erro", "infinito", "skeleton"],
  sections: [
    {
      id: "virtualizacao",
      title: "Virtualização — 10.000 linhas",
      description: "Só as linhas visíveis são renderizadas; `aria-rowcount`/`aria-rowindex` preservam a navegação por leitores de tela.",
      props: ["virtualized", "estimateRowHeight", "overscan", "height"],
      render: () => (
        <TableFrame height={380}>
          <StTable
            data={PEDIDOS_GRANDE}
            columns={colunasPedidoCompletas}
            getRowId={getPedidoId}
            caption="10.000 pedidos"
            virtualized
            manualSorting={false}
            manualFiltering={false}
            showFilters
            estimateRowHeight={50}
            overscan={8}
          />
        </TableFrame>
      ),
    },
    {
      id: "incremental",
      title: "Carregamento incremental",
      props: ["pagination", "totalCount"],
      render: () => <CarregamentoInfinito />,
    },
    {
      id: "loading",
      title: "Carregando",
      description: "`loading` marca a tabela com `aria-busy` e anuncia o estado.",
      props: ["loading"],
      render: () => <LoadingAlternado />,
    },
    {
      id: "loaders",
      title: "Estilos de loader",
      props: ['loader="spinner|squares|square-snake"'],
      render: () => (
        <DemoGrid cols={3}>
          {(["spinner", "squares", "square-snake"] as const).map((loader) => (
            <DemoItem key={loader} label={loader}>
              <TableFrame height={220}>
                <StTable data={[]} columns={colunasPedidoBasicas} getRowId={getPedidoId} caption={`Carregando (${loader})`} loading loader={loader} />
              </TableFrame>
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "vazio",
      title: "Vazio",
      props: ["emptyMessage"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="mensagem padrão">
            <TableFrame height={200}>
              <StTable data={[]} columns={colunasPedidoBasicas} getRowId={getPedidoId} caption="Sem pedidos" />
            </TableFrame>
          </DemoItem>
          <DemoItem label="emptyMessage customizado">
            <TableFrame height={200}>
              <StTable data={[]} columns={colunasPedidoBasicas} getRowId={getPedidoId} caption="Sem pedidos (custom)" emptyMessage="Nenhum pedido neste período." />
            </TableFrame>
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "erro",
      title: "Erro",
      description: "`error` substitui as linhas por uma mensagem com `role=\"alert\"`.",
      props: ["error"],
      render: () => <ErroDemo />,
    },
  ],
});
