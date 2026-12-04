import { useMemo, useState } from "react";
import { Hourglass, Package, RefreshCw, Wallet } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { StPageSkeleton } from "@/layouts/st-page-skeleton";
import { StChartSkeleton } from "@/components/st-chart-skeleton";
import { StLoaderBoxes } from "@/components/loaders/loader-boxes/loader-boxes";
import { StLoaderSquares } from "@/components/loaders/loader-squares/loader-squares";
import { Button } from "@/components/ui/button";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import { criarAleatorio } from "@/demos/_shared/data/dashboards/_gerador";
import {
  ChartPanel,
  DashboardFrame,
  Panel,
  contarFiltrosAtivos,
  formatarMoeda,
  formatarNumero,
  type DashboardBaseProps,
} from "./dashboard-kit";

const CATEGORIAS = ["Bebidas", "Mercearia", "Limpeza", "Higiene", "Hortifruti"];
const MODOS = ["Esqueletos nos componentes", "Esqueleto de página inteira", "Loader de caixas", "Loader de quadrados"] as const;
type Modo = (typeof MODOS)[number];

interface Item {
  id: string;
  categoria: string;
  produto: string;
  estoque: number;
  valor: number;
}

const ITENS: Item[] = (() => {
  const rng = criarAleatorio(12);
  return Array.from({ length: 40 }, (_, i) => ({
    id: `P-${i + 1}`,
    categoria: rng.item(CATEGORIAS),
    produto: `Produto ${i + 1}`,
    estoque: rng.inteiro(0, 400),
    valor: rng.inteiro(5, 180),
  }));
})();

const COLUNAS: StTableColumnDef<Item>[] = [
  { accessorKey: "produto", header: "Produto" },
  { accessorKey: "categoria", header: "Categoria" },
  { accessorKey: "estoque", header: "Estoque", meta: { numeric: true, align: "right" } },
  { accessorKey: "valor", header: "Preço", cell: ({ getValue }) => formatarMoeda(Number(getValue())), meta: { numeric: true, align: "right" } },
];

export interface CarregamentoDashboardProps extends DashboardBaseProps {
  /** Estado inicial de carregamento (útil em testes e stories). */
  defaultLoading?: boolean;
}

/**
 * Alterna entre o estado carregado e diferentes formas de carregamento:
 * `loading` nos componentes, `StPageSkeleton` ou os loaders animados.
 */
export function CarregamentoDashboard({ defaultLoading = false, theme, ...frame }: CarregamentoDashboardProps) {
  const [carregando, setCarregando] = useState(defaultLoading);
  const [modo, setModo] = useState<Modo>(MODOS[0]);
  const [categorias, setCategorias] = useState<string[]>([]);

  const filtrados = useMemo(
    () => ITENS.filter((i) => categorias.length === 0 || categorias.includes(i.categoria)),
    [categorias],
  );
  const valorEstoque = filtrados.reduce((s, i) => s + i.estoque * i.valor, 0);
  const porCategoria = CATEGORIAS.map((c) => ({
    nome: c,
    total: filtrados.filter((i) => i.categoria === c).reduce((s, i) => s + i.estoque, 0),
  }));

  const botao = (
    <Button type="button" variant="outline" aria-pressed={carregando} onClick={() => setCarregando((v) => !v)}>
      <RefreshCw data-icon="inline-start" aria-hidden="true" />
      {carregando ? "Concluir carregamento" : "Simular carregamento"}
    </Button>
  );

  const porComponente = modo === MODOS[0];

  let conteudo;
  if (carregando && modo === MODOS[1]) {
    conteudo = <StPageSkeleton usePageLayout={false} metricsCount={3} chartCount={1} listRows={4} ariaLabel="Carregando a página" />;
  } else if (carregando && !porComponente) {
    conteudo = (
      <div className="flex min-h-[320px] items-center justify-center">
        {modo === MODOS[2] ? (
          <StLoaderBoxes label="Carregando o painel" />
        ) : (
          <StLoaderSquares label="Carregando o painel" />
        )}
      </div>
    );
  } else {
    conteudo = (
      <>
        <section aria-label="Indicadores de estoque" className="grid grid-cols-1 gap-3 @lg:grid-cols-3">
          <StIndicatorCard loading={carregando} title="Itens" value={formatarNumero(filtrados.length)} meta="No catálogo" iconSrc={<Package aria-hidden="true" />} />
          <StIndicatorCard
            loading={carregando}
            title="Valor em estoque"
            value={formatarMoeda(valorEstoque)}
            meta="Estoque × preço"
            iconSrc={<Wallet aria-hidden="true" />}
            accent="bg-emerald-500/10 text-emerald-600"
            leftBorderColor="border-l-emerald-500"
          />
          <StIndicatorCard
            loading={carregando}
            title="Sem estoque"
            value={formatarNumero(filtrados.filter((i) => i.estoque === 0).length)}
            meta="Itens zerados"
            iconSrc={<Hourglass aria-hidden="true" />}
            accent="bg-rose-500/10 text-rose-600"
            leftBorderColor="border-l-rose-500"
          />
        </section>
        <ChartPanel title="Estoque por categoria" summary={porCategoria.map((c) => `${c.nome}: ${c.total}`).join("; ")}>
          {carregando ? (
            <StChartSkeleton showTitle={false} ariaLabel="Carregando gráfico" />
          ) : (
            <StBarChart
              style={{ height: 260 }}
              theme={theme}
              data={{ labels: porCategoria.map((c) => c.nome), series: [{ name: "Unidades", data: porCategoria.map((c) => c.total) }] }}
            />
          )}
        </ChartPanel>
        <Panel title="Produtos">
          <StTable
            data={carregando ? [] : filtrados}
            columns={COLUNAS}
            getRowId={(i) => i.id}
            loading={carregando}
            manualSorting={false}
            manualFiltering={false}
            showFilters={false}
            pageSize={6}
            caption="Produtos em estoque"
            emptyMessage="Nenhum produto nesta categoria."
          />
        </Panel>
      </>
    );
  }

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      busy={carregando}
      title="Estados de carregamento"
      description="Alterne o carregamento e escolha como ele é exibido."
      icon={<Hourglass />}
      actions={botao}
      filters={
        <>
          <FloatingLabelAutocomplete
            label="Modo de carregamento"
            options={[...MODOS]}
            value={modo}
            onChange={(v) => setModo((v as Modo) || MODOS[0])}
          />
          <FloatingLabelMultiSelect label="Categorias" options={CATEGORIAS} value={categorias} onChange={(v) => setCategorias(v as string[])} showSelectAllButtons />
        </>
      }
      onResetFilters={() => {
        setModo(MODOS[0]);
        setCategorias([]);
      }}
      activeFilters={contarFiltrosAtivos([modo, categorias], [MODOS[0], []])}
      status={carregando ? "Carregando dados…" : `${formatarNumero(filtrados.length)} produtos exibidos.`}
    >
      {conteudo}
    </DashboardFrame>
  );
}
