import { useCallback, useMemo, useState } from "react";
import {
  BadgePercent,
  Download,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StBarListCard } from "@/components/st-bar-list-card";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StDonutChart } from "@/components/charts/st-donut-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelDateRangeCalendar } from "@/components/inputs/floating-label-date-range-calendar";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  CANAIS_VENDA,
  MESES_VENDAS,
  META_FATURAMENTO_MENSAL,
  PEDIDOS,
  PRODUTOS,
  REGIOES_VENDA,
  VENDAS_FIM,
  VENDAS_INICIO,
  VENDEDORES,
  type CanalVenda,
  type Pedido,
  type RegiaoVenda,
  type StatusPedido,
} from "@/demos/_shared/data/dashboards/vendas";
import {
  chaveMes,
  diferencaDias,
  mesesEntre,
  rotuloMes,
  somar,
  somarDias,
  variacao,
} from "@/demos/_shared/data/dashboards/_gerador";
import {
  ChartPanel,
  DashboardFrame,
  DashboardGrid,
  PersonCell,
  StatusBadge,
  contarFiltrosAtivos,
  formatarData,
  formatarMoeda,
  formatarMoedaCompacta,
  formatarNumero,
  formatarPercentual,
  textoVariacao,
  useDashboardToasts,
  type DashboardBaseProps,
  type StatusTone,
} from "./dashboard-kit";

type Metrica = "faturamento" | "pedidos";

interface Periodo {
  startDate: string | null;
  endDate: string | null;
}

const PERIODO_PADRAO: Periodo = { startDate: VENDAS_INICIO, endDate: VENDAS_FIM };

const PRESETS = [
  { id: "ano", label: "Ano até agora", from: VENDAS_INICIO, to: VENDAS_FIM, default: true },
  { id: "semestre", label: "Últimos 6 meses", from: "2026-06-01", to: VENDAS_FIM },
  { id: "trimestre", label: "Último trimestre", from: "2026-09-01", to: VENDAS_FIM },
  { id: "black-friday", label: "Novembro", from: "2026-11-01", to: VENDAS_FIM },
];

const TOM_STATUS: Record<StatusPedido, StatusTone> = {
  Faturado: "sucesso",
  Pendente: "alerta",
  Cancelado: "perigo",
};

const OPCOES_VENDEDOR = VENDEDORES.map((v) => ({ value: v.id, label: v.nome }));

const COLUNAS: StTableColumnDef<Pedido>[] = [
  { accessorKey: "id", header: "Pedido", meta: { width: 120 } },
  {
    accessorKey: "data",
    header: "Data",
    cell: ({ row }) => formatarData(row.original.data),
    meta: { width: 110 },
  },
  { accessorKey: "cliente", header: "Cliente" },
  {
    accessorKey: "vendedor",
    header: "Vendedor",
    cell: ({ row }) => <PersonCell nome={row.original.vendedor} detalhe={row.original.regiao} />,
  },
  { accessorKey: "canal", header: "Canal" },
  { accessorKey: "produto", header: "Produto" },
  {
    accessorKey: "valor",
    header: "Valor",
    cell: ({ getValue }) => formatarMoeda(Number(getValue())),
    meta: { numeric: true, align: "right", sum: true },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <StatusBadge tone={TOM_STATUS[row.original.status]}>{row.original.status}</StatusBadge>
    ),
  },
];

function noPeriodo(p: Pedido, periodo: Periodo) {
  return (
    (!periodo.startDate || p.data >= periodo.startDate) &&
    (!periodo.endDate || p.data <= periodo.endDate)
  );
}

function resumo(pedidos: Pedido[]) {
  const faturados = pedidos.filter((p) => p.status === "Faturado");
  const validos = pedidos.filter((p) => p.status !== "Cancelado");
  const faturamento = somar(faturados, (p) => p.valor);
  return {
    faturamento,
    pedidos: validos.length,
    ticket: faturados.length ? faturamento / faturados.length : 0,
    cancelamento: pedidos.length
      ? (pedidos.filter((p) => p.status === "Cancelado").length / pedidos.length) * 100
      : 0,
  };
}

export interface VendasDashboardProps extends DashboardBaseProps {
  /** Pedidos usados pelo dashboard. Padrão = dados de exemplo. */
  pedidos?: Pedido[];
}

/**
 * Dashboard comercial: filtros de período, região, canal e vendedor
 * recalculam KPIs, gráficos, ranking e tabela. Clique nos KPIs troca a
 * métrica do gráfico; clique em barra/fatia/produto aplica filtro cruzado.
 */
export function VendasDashboard({ pedidos = PEDIDOS, theme, ...frame }: VendasDashboardProps) {
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_PADRAO);
  const [regioes, setRegioes] = useState<RegiaoVenda[]>([]);
  const [canais, setCanais] = useState<CanalVenda[]>([]);
  const [vendedor, setVendedor] = useState<string | null>(null);
  const [metrica, setMetrica] = useState<Metrica>("faturamento");
  const [mes, setMes] = useState<string | null>(null);
  const [produto, setProduto] = useState<string | null>(null);
  const [chartKey, setChartKey] = useState(0);
  const [pedidoAberto, setPedidoAberto] = useState<Pedido | null>(null);
  const { toast, toaster } = useDashboardToasts();

  const segmento = useCallback(
    (p: Pedido) =>
      (regioes.length === 0 || regioes.includes(p.regiao)) &&
      (canais.length === 0 || canais.includes(p.canal)) &&
      (!vendedor || p.vendedorId === vendedor),
    [regioes, canais, vendedor],
  );

  const filtrados = useMemo(
    () => pedidos.filter((p) => noPeriodo(p, periodo) && segmento(p)),
    [pedidos, periodo, segmento],
  );

  // Período anterior de mesmo tamanho, para a comparação dos KPIs.
  const anterior = useMemo(() => {
    if (!periodo.startDate || !periodo.endDate) return [];
    const dias = diferencaDias(periodo.startDate, periodo.endDate) + 1;
    const fim = somarDias(periodo.startDate, -1);
    const inicio = somarDias(fim, -(dias - 1));
    return pedidos.filter(
      (p) => p.data >= inicio && p.data <= fim && segmento(p),
    );
  }, [pedidos, periodo, segmento]);

  const atual = resumo(filtrados);
  const base = resumo(anterior);

  const meses = useMemo(() => {
    if (!periodo.startDate || !periodo.endDate) return MESES_VENDAS;
    return mesesEntre(chaveMes(periodo.startDate), chaveMes(periodo.endDate));
  }, [periodo]);

  const porMes = useMemo(
    () =>
      meses.map((m) => {
        const doMes = filtrados.filter((p) => chaveMes(p.data) === m);
        const r = resumo(doMes);
        return metrica === "faturamento" ? r.faturamento : r.pedidos;
      }),
    [filtrados, meses, metrica],
  );

  const porCanal = useMemo(
    () =>
      CANAIS_VENDA.map((canal) => ({
        name: canal,
        value: somar(
          filtrados.filter((p) => p.canal === canal && p.status === "Faturado"),
          (p) => p.valor,
        ),
      })).filter((item) => item.value > 0),
    [filtrados],
  );

  const ranking = useMemo(
    () =>
      PRODUTOS.map((prod) => ({
        id: prod.id,
        label: prod.nome,
        value: somar(
          filtrados.filter((p) => p.produtoId === prod.id && p.status === "Faturado"),
          (p) => p.valor,
        ),
      }))
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 8),
    [filtrados],
  );

  const tabela = useMemo(
    () =>
      filtrados.filter(
        (p) => (!mes || chaveMes(p.data) === mes) && (!produto || p.produtoId === produto),
      ),
    [filtrados, mes, produto],
  );

  const segmentoAtivo = regioes.length > 0 || canais.length > 0 || vendedor !== null;
  const ativos = contarFiltrosAtivos(
    [periodo, regioes, canais, vendedor, mes, produto],
    [PERIODO_PADRAO, [], [], null, null, null],
  );

  const limpar = () => {
    setPeriodo(PERIODO_PADRAO);
    setRegioes([]);
    setCanais([]);
    setVendedor(null);
    setMes(null);
    setProduto(null);
    setChartKey((k) => k + 1);
  };

  const alternarCanal = (nome: string) => {
    const canal = nome as CanalVenda;
    setCanais((prev) => (prev.length === 1 && prev[0] === canal ? [] : [canal]));
  };

  const selectedProduto = produto ? ranking.findIndex((r) => r.id === produto) : -1;
  const formatarMetrica = metrica === "faturamento" ? formatarMoedaCompacta : formatarNumero;
  const melhorMes = porMes.reduce(
    (melhor, valor, i) => (valor > melhor.valor ? { valor, i } : melhor),
    { valor: -1, i: -1 },
  );

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel comercial"
      description="Faturamento, pedidos e desempenho de produtos por período, região, canal e vendedor."
      metadata="Dados de exemplo — atualizados em 28/11/2026 às 08:00"
      icon={<TrendingUp />}
      actions={
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  toast.add({
                    title: "Exportação iniciada",
                    description: `${formatarNumero(tabela.length)} pedidos serão enviados para o seu e-mail.`,
                  })
                }
              >
                <Download data-icon="inline-start" aria-hidden="true" />
                Exportar
              </Button>
            }
          />
          <TooltipContent>Exporta os pedidos filtrados em CSV</TooltipContent>
        </Tooltip>
      }
      filters={
        <>
          <FloatingLabelDateRangeCalendar
            label="Período"
            value={periodo}
            onChange={(value) => {
              setPeriodo(value);
              setMes(null);
            }}
            minDate={VENDAS_INICIO}
            maxDate={VENDAS_FIM}
            presets={PRESETS}
          />
          <FloatingLabelMultiSelect
            label="Regiões"
            options={REGIOES_VENDA}
            value={regioes}
            onChange={(value) => setRegioes(value as RegiaoVenda[])}
            showSelectAllButtons
          />
          <FloatingLabelMultiSelect
            label="Canais de venda"
            options={CANAIS_VENDA}
            value={canais}
            onChange={(value) => setCanais(value as CanalVenda[])}
          />
          <FloatingLabelAutocomplete
            label="Vendedor"
            options={OPCOES_VENDEDOR}
            value={vendedor}
            onChange={(value) => setVendedor(value ? String(value) : null)}
            clearable
            emptyMessage="Nenhum vendedor encontrado"
          />
        </>
      }
      onResetFilters={limpar}
      activeFilters={ativos}
      status={`Exibindo ${formatarNumero(filtrados.length)} pedidos de ${formatarNumero(pedidos.length)}.`}
    >
      <section aria-label="Indicadores de vendas" className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StIndicatorCard
          title="Faturamento"
          value={formatarMoeda(atual.faturamento)}
          meta={textoVariacao(variacao(atual.faturamento, base.faturamento))}
          iconSrc={<Wallet aria-hidden="true" />}
          onClick={() => setMetrica("faturamento")}
          isSelected={metrica === "faturamento"}
          textModal="Soma dos pedidos faturados no período. Clique no card para exibir esta métrica no gráfico mensal."
        />
        <StIndicatorCard
          title="Pedidos válidos"
          value={formatarNumero(atual.pedidos)}
          meta={textoVariacao(variacao(atual.pedidos, base.pedidos))}
          iconSrc={<ShoppingCart aria-hidden="true" />}
          accent="bg-sky-500/10 text-sky-600"
          leftBorderColor="border-l-sky-500"
          onClick={() => setMetrica("pedidos")}
          isSelected={metrica === "pedidos"}
        />
        <StIndicatorCard
          title="Ticket médio"
          value={formatarMoeda(atual.ticket)}
          meta={textoVariacao(variacao(atual.ticket, base.ticket))}
          iconSrc={<Receipt aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
        <StIndicatorCard
          title="Taxa de cancelamento"
          value={formatarPercentual(atual.cancelamento)}
          meta={`${formatarPercentual(base.cancelamento)} no período anterior`}
          iconSrc={<BadgePercent aria-hidden="true" />}
          accent="bg-rose-500/10 text-rose-600"
          leftBorderColor="border-l-rose-500"
        />
      </section>

      <DashboardGrid cols={3}>
        <ChartPanel
          className="@3xl:col-span-2"
          title={metrica === "faturamento" ? "Faturamento mensal" : "Pedidos por mês"}
          description={
            mes
              ? `Mês selecionado: ${rotuloMes(mes)} — a tabela mostra só este mês.`
              : "Clique em uma barra para filtrar a tabela pelo mês."
          }
          actions={
            mes ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMes(null);
                  setChartKey((k) => k + 1);
                }}
              >
                Limpar mês
              </Button>
            ) : null
          }
          summary={
            melhorMes.i >= 0
              ? `${meses.length} meses. Maior valor em ${rotuloMes(meses[melhorMes.i] ?? "")}: ${formatarMetrica(melhorMes.valor)}.`
              : "Sem dados no período."
          }
        >
          <StBarChart
            theme={theme}
            key={`${meses.join()}-${chartKey}`}
            style={{ height: 300 }}
            data={{
              labels: meses.map(rotuloMes),
              series: [
                {
                  name: metrica === "faturamento" ? "Faturamento" : "Pedidos",
                  data: porMes,
                },
              ],
            }}
            valueFormatter={(v) => (v == null ? "—" : formatarMetrica(v))}
            meta={metrica === "faturamento" && !segmentoAtivo ? META_FATURAMENTO_MENSAL : null}
            metaLabel="Meta mensal"
            selectionMode="single"
            onSelectionChange={(sel) => {
              const item = sel[0];
              setMes(item ? (meses[item.dataIndex] ?? null) : null);
            }}
          />
        </ChartPanel>

        <ChartPanel
          title="Faturamento por canal"
          description="Clique em uma fatia para filtrar pelo canal."
          summary={porCanal
            .map((c) => `${c.name}: ${formatarMoeda(c.value)}`)
            .join("; ")}
        >
          <StDonutChart
            style={{ height: 300 }}
            data={porCanal}
            name="Faturamento por canal"
            colors={["#583894", "#0ea5e9", "#10b981", "#f59e0b"]}
            formatValue={formatarMoedaCompacta}
            totalLabel="Faturado"
            theme={theme}
            onChartClick={(params) => alternarCanal(String(params.name))}
          />
        </ChartPanel>
      </DashboardGrid>

      <DashboardGrid cols={3}>
        <StBarListCard
          title="Produtos mais vendidos"
          subtitle="Faturamento por produto. Clique para filtrar a tabela."
          items={ranking}
          valueFormatter={formatarMoedaCompacta}
          selectedIndex={selectedProduto >= 0 ? selectedProduto : null}
          onItemClick={(item) => {
            const alvo = ranking.find((r) => r.label === item.label);
            setProduto((prev) => (alvo && prev !== alvo.id ? alvo.id : null));
          }}
          emptyText="Nenhum produto faturado com os filtros atuais."
        />
        <div className="min-w-0 @3xl:col-span-2">
          <StTable
            data={tabela}
            columns={COLUNAS}
            getRowId={(p) => p.id}
            manualSorting={false}
            manualFiltering={false}
            showFilters={false}
            showGlobalFilter
            globalFilterPlaceholder="Buscar pedido, cliente ou produto"
            pageSize={8}
            caption="Pedidos filtrados. Clique em uma linha para ver os detalhes."
            emptyMessage="Nenhum pedido para os filtros selecionados."
            onRowClick={setPedidoAberto}
            getRowTone={(p) => (p.status === "Cancelado" ? "muted" : null)}
            statusContent={({ total }) => `${formatarNumero(total)} pedidos`}
          />
        </div>
      </DashboardGrid>

      <Sheet open={pedidoAberto !== null} onOpenChange={(open) => !open && setPedidoAberto(null)}>
        <SheetContent className={theme === "dark" ? "dark" : undefined}>
          {pedidoAberto ? (
            <>
              <SheetHeader>
                <SheetTitle>Pedido {pedidoAberto.id}</SheetTitle>
                <SheetDescription>
                  {pedidoAberto.cliente} — {formatarData(pedidoAberto.data)}
                </SheetDescription>
              </SheetHeader>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 text-sm">
                <dt className="text-muted-foreground">Produto</dt>
                <dd>{pedidoAberto.produto}</dd>
                <dt className="text-muted-foreground">Quantidade</dt>
                <dd>{pedidoAberto.quantidade}</dd>
                <dt className="text-muted-foreground">Valor</dt>
                <dd className="font-semibold">{formatarMoeda(pedidoAberto.valor)}</dd>
                <dt className="text-muted-foreground">Canal</dt>
                <dd>{pedidoAberto.canal}</dd>
                <dt className="text-muted-foreground">Vendedor</dt>
                <dd>{pedidoAberto.vendedor}</dd>
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge tone={TOM_STATUS[pedidoAberto.status]}>{pedidoAberto.status}</StatusBadge>
                </dd>
              </dl>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
      {toaster}
    </DashboardFrame>
  );
}
