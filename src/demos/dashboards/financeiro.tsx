import { useMemo, useState } from "react";
import { ArrowDownCircle, ArrowUpCircle, Landmark, PiggyBank, Scale } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StCard } from "@/components/st-card";
import { StMetricBarList } from "@/components/st-metric-bar-list";
import { StLineChart } from "@/components/charts/st-line-chart";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StDonutChart } from "@/components/charts/st-donut-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelMonthRangeCalendar } from "@/components/inputs/floating-label-month-range-calendar";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import { FloatingLabelInput } from "@/components/inputs/floating-label-input";
import {
  CATEGORIAS_DESPESA,
  CENTROS_CUSTO,
  CONTAS_BANCARIAS,
  FINANCEIRO_FIM,
  FINANCEIRO_INICIO,
  LANCAMENTOS,
  ORCAMENTO_ANUAL,
  SALDO_INICIAL,
  type Lancamento,
  type StatusLancamento,
} from "@/demos/_shared/data/dashboards/financeiro";
import { chaveMes, mesesEntre, rotuloMes, somar } from "@/demos/_shared/data/dashboards/_gerador";
import {
  ChartPanel,
  DashboardFrame,
  DashboardGrid,
  Panel,
  StatusBadge,
  contarFiltrosAtivos,
  formatarData,
  formatarMoeda,
  formatarMoedaCompacta,
  formatarNumero,
  formatarPercentual,
  type DashboardBaseProps,
  type StatusTone,
} from "./dashboard-kit";

interface PeriodoMes {
  startDate: string | null;
  endDate: string | null;
}

const PERIODO_PADRAO: PeriodoMes = { startDate: FINANCEIRO_INICIO, endDate: FINANCEIRO_FIM };

const PRESETS = [
  { id: "ano", label: "Ano de 2026", from: "2026-01", to: "2026-12", default: true },
  { id: "s1", label: "1º semestre", from: "2026-01", to: "2026-06" },
  { id: "s2", label: "2º semestre", from: "2026-07", to: "2026-12" },
  { id: "t4", label: "4º trimestre", from: "2026-10", to: "2026-12" },
];

const TOM_STATUS: Record<StatusLancamento, StatusTone> = {
  Pago: "sucesso",
  Previsto: "info",
  Atrasado: "perigo",
};

const NOME_CONTA = Object.fromEntries(CONTAS_BANCARIAS.map((c) => [c.value, c.label]));

const COLUNAS: StTableColumnDef<Lancamento>[] = [
  {
    accessorKey: "data",
    header: "Vencimento",
    cell: ({ row }) => formatarData(row.original.data),
    meta: { width: 120 },
  },
  { accessorKey: "descricao", header: "Descrição" },
  { accessorKey: "categoria", header: "Categoria" },
  { accessorKey: "centroCusto", header: "Centro de custo" },
  {
    accessorKey: "conta",
    header: "Conta",
    cell: ({ row }) => NOME_CONTA[row.original.conta] ?? row.original.conta,
  },
  {
    id: "valor",
    header: "Valor",
    accessorFn: (l) => (l.tipo === "Despesa" ? -l.valor : l.valor),
    cell: ({ getValue }) => {
      const valor = Number(getValue());
      return (
        <span className={valor < 0 ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}>
          {valor < 0 ? "− " : "+ "}
          {formatarMoeda(Math.abs(valor))}
        </span>
      );
    },
    meta: { numeric: true, align: "right", sum: true },
  },
  {
    accessorKey: "status",
    header: "Situação",
    cell: ({ row }) => (
      <StatusBadge tone={TOM_STATUS[row.original.status]}>{row.original.status}</StatusBadge>
    ),
  },
];

export interface FinanceiroDashboardProps extends DashboardBaseProps {
  lancamentos?: Lancamento[];
}

/**
 * Dashboard financeiro: receitas x despesas, fluxo de caixa, despesas por
 * categoria, execução orçamentária e lançamentos. Todos os blocos reagem ao
 * período (mês a mês), centros de custo, conta bancária e valor mínimo.
 */
export function FinanceiroDashboard({
  lancamentos = LANCAMENTOS,
  theme,
  ...frame
}: FinanceiroDashboardProps) {
  const [periodo, setPeriodo] = useState<PeriodoMes>(PERIODO_PADRAO);
  const [centros, setCentros] = useState<string[]>([]);
  const [conta, setConta] = useState<string | null>(null);
  const [valorMinimo, setValorMinimo] = useState("");

  const meses = useMemo(
    () =>
      mesesEntre(periodo.startDate ?? FINANCEIRO_INICIO, periodo.endDate ?? FINANCEIRO_FIM),
    [periodo],
  );

  const filtrados = useMemo(() => {
    const minimo = Number(valorMinimo) || 0;
    const mesesSet = new Set(meses);
    return lancamentos.filter(
      (l) =>
        mesesSet.has(chaveMes(l.data)) &&
        (centros.length === 0 || centros.includes(l.centroCusto)) &&
        (!conta || l.conta === conta) &&
        l.valor >= minimo,
    );
  }, [lancamentos, meses, centros, conta, valorMinimo]);

  const receitas = filtrados.filter((l) => l.tipo === "Receita");
  const despesas = filtrados.filter((l) => l.tipo === "Despesa");
  const totalReceitas = somar(receitas, (l) => l.valor);
  const totalDespesas = somar(despesas, (l) => l.valor);
  const resultado = totalReceitas - totalDespesas;
  const margem = totalReceitas ? (resultado / totalReceitas) * 100 : 0;
  const emAtraso = somar(
    receitas.filter((l) => l.status === "Atrasado"),
    (l) => l.valor,
  );

  const serieMensal = useMemo(
    () =>
      meses.map((m) => {
        const doMes = filtrados.filter((l) => chaveMes(l.data) === m);
        const r = somar(doMes.filter((l) => l.tipo === "Receita"), (l) => l.valor);
        const d = somar(doMes.filter((l) => l.tipo === "Despesa"), (l) => l.valor);
        return { mes: m, receitas: r, despesas: d, saldo: r - d };
      }),
    [filtrados, meses],
  );

  const saldoFinal =
    SALDO_INICIAL + somar(serieMensal, (s) => s.saldo);

  const porCategoria = useMemo(
    () =>
      CATEGORIAS_DESPESA.map((categoria) => ({
        name: categoria,
        value: somar(despesas.filter((l) => l.categoria === categoria), (l) => l.valor),
      }))
        .filter((c) => c.value > 0)
        .sort((a, b) => b.value - a.value),
    [despesas],
  );

  const execucao = useMemo(() => {
    const fator = meses.length / 12;
    return CENTROS_CUSTO.filter((c) => centros.length === 0 || centros.includes(c)).map((centro) => {
      const orcado = (ORCAMENTO_ANUAL[centro] ?? 0) * fator;
      const realizado = somar(
        despesas.filter((l) => l.centroCusto === centro),
        (l) => l.valor,
      );
      return { centro, orcado, realizado, pct: orcado ? (realizado / orcado) * 100 : 0 };
    });
  }, [despesas, meses, centros]);

  const orcadoTotal = somar(execucao, (e) => e.orcado);
  const realizadoTotal = somar(execucao, (e) => e.realizado);

  const ativos = contarFiltrosAtivos(
    [periodo, centros, conta, valorMinimo],
    [PERIODO_PADRAO, [], null, ""],
  );

  const piorMes = serieMensal.reduce<(typeof serieMensal)[number] | null>(
    (pior, s) => (!pior || s.saldo < pior.saldo ? s : pior),
    null,
  );

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel financeiro"
      description="Receitas, despesas, fluxo de caixa e execução do orçamento."
      metadata="Valores em reais. Lançamentos após 28/11/2026 são previstos."
      icon={<Landmark />}
      filters={
        <>
          <FloatingLabelMonthRangeCalendar
            label="Competência"
            value={periodo}
            onChange={(value) => setPeriodo(value)}
            minDate={FINANCEIRO_INICIO}
            maxDate={FINANCEIRO_FIM}
            presets={PRESETS}
          />
          <FloatingLabelMultiSelect
            label="Centros de custo"
            options={CENTROS_CUSTO}
            value={centros}
            onChange={(value) => setCentros(value as string[])}
            showSelectAllButtons
          />
          <FloatingLabelAutocomplete
            label="Conta bancária"
            options={CONTAS_BANCARIAS}
            value={conta}
            onChange={(value) => setConta(value ? String(value) : null)}
            clearable
          />
          <FloatingLabelInput
            label="Valor mínimo (R$)"
            mode="numeric"
            value={valorMinimo}
            onChange={(e) => setValorMinimo(e.target.value)}
            helperText="Ignora lançamentos abaixo deste valor"
          />
        </>
      }
      onResetFilters={() => {
        setPeriodo(PERIODO_PADRAO);
        setCentros([]);
        setConta(null);
        setValorMinimo("");
      }}
      activeFilters={ativos}
      status={`${formatarNumero(filtrados.length)} lançamentos em ${meses.length} ${meses.length === 1 ? "mês" : "meses"}.`}
    >
      <section
        aria-label="Indicadores financeiros"
        className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4"
      >
        <StIndicatorCard
          title="Receitas"
          value={formatarMoeda(totalReceitas)}
          meta={`${formatarNumero(receitas.length)} lançamentos`}
          iconSrc={<ArrowUpCircle aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
        <StIndicatorCard
          title="Despesas"
          value={formatarMoeda(totalDespesas)}
          meta={`${formatarNumero(despesas.length)} lançamentos`}
          iconSrc={<ArrowDownCircle aria-hidden="true" />}
          accent="bg-rose-500/10 text-rose-600"
          leftBorderColor="border-l-rose-500"
        />
        <StIndicatorCard
          title="Resultado"
          value={formatarMoeda(resultado)}
          meta={`Margem de ${formatarPercentual(margem)}`}
          iconSrc={<Scale aria-hidden="true" />}
          leftBorderColor={resultado >= 0 ? "border-l-primary" : "border-l-red-600"}
          textModal="Resultado = receitas − despesas do período filtrado. A margem é o resultado dividido pelas receitas."
        />
        <StCard
          className="min-h-16 border p-0"
          roundedClass="rounded-xl"
          shadowClass="shadow-sm"
          gutter="px-4 py-2"
          header={<span className="text-xs text-muted-foreground">Saldo projetado em caixa</span>}
          content={<span className="text-lg font-semibold">{formatarMoeda(saldoFinal)}</span>}
          footer={
            <span className="text-xs text-muted-foreground">
              {emAtraso > 0
                ? `${formatarMoeda(emAtraso)} a receber em atraso`
                : "Nenhum recebimento em atraso"}
            </span>
          }
          icon={<PiggyBank className="size-5 text-primary" aria-hidden="true" />}
        />
      </section>

      <DashboardGrid>
        <ChartPanel
          title="Receitas x despesas"
          description="Evolução mensal dentro da competência filtrada."
          summary={serieMensal
            .map(
              (s) =>
                `${rotuloMes(s.mes)}: receitas ${formatarMoeda(s.receitas)}, despesas ${formatarMoeda(s.despesas)}`,
            )
            .join("; ")}
        >
          <StLineChart
            colorMode={theme}
            style={{ height: 300 }}
            group="financeiro-mensal"
            variant="line"
            data={{
              labels: meses.map(rotuloMes),
              series: [
                { name: "Receitas", values: serieMensal.map((s) => s.receitas), theme: "green" },
                { name: "Despesas", values: serieMensal.map((s) => s.despesas), theme: "rose" },
              ],
            }}
            formatValue={formatarMoedaCompacta}
            average={null}
          />
        </ChartPanel>
        <ChartPanel
          title="Fluxo de caixa mensal"
          description="Resultado de cada mês (verde = positivo, vermelho = negativo)."
          summary={
            piorMes
              ? `Pior mês: ${rotuloMes(piorMes.mes)} com ${formatarMoeda(piorMes.saldo)}. Saldo projetado: ${formatarMoeda(saldoFinal)}.`
              : "Sem dados."
          }
        >
          <StBarChart
            theme={theme}
            style={{ height: 300 }}
            data={{
              labels: meses.map(rotuloMes),
              series: [
                {
                  name: "Resultado",
                  data: serieMensal.map((s) => ({
                    value: s.saldo,
                    itemStyle: { color: s.saldo >= 0 ? "#10b981" : "#ef4444" },
                  })),
                },
              ],
            }}
            valueFormatter={(v) => (v == null ? "—" : formatarMoedaCompacta(v))}
            meta={0}
            metaLabel="Equilíbrio"
          />
        </ChartPanel>
      </DashboardGrid>

      <DashboardGrid>
        <ChartPanel
          title="Despesas por categoria"
          summary={porCategoria.map((c) => `${c.name}: ${formatarMoeda(c.value)}`).join("; ")}
        >
          <StDonutChart
            style={{ height: 320 }}
            data={porCategoria}
            name="Despesas por categoria"
            colorRange={{ from: "#9f1239", to: "#fda4af" }}
            formatValue={formatarMoedaCompacta}
            totalLabel="Despesas"
            theme={theme}
          />
        </ChartPanel>
        <Panel
          title="Execução orçamentária"
          description="Despesa realizada sobre o orçamento proporcional ao período."
        >
          <StMetricBarList
            metrics={[
              { title: "Orçado no período", text: formatarMoedaCompacta(orcadoTotal) },
              { title: "Realizado", text: formatarMoedaCompacta(realizadoTotal) },
              {
                title: "Execução",
                text: formatarPercentual(orcadoTotal ? (realizadoTotal / orcadoTotal) * 100 : 0),
              },
            ]}
            list={{
              title: "Por centro de custo",
              meta: "Linha tracejada = 100% do orçamento",
              maxValue: 130,
              target: 100,
              targetLabel: "Orçamento",
              variant: "stacked",
              items: execucao.map((e) => ({
                id: e.centro,
                label: e.centro,
                value: Math.min(130, e.pct),
                valueLabel: {
                  value: formatarMoedaCompacta(e.realizado),
                  percentage: `${formatarPercentual(e.pct, 0)} do orçado`,
                },
              })),
            }}
          />
        </Panel>
      </DashboardGrid>

      <Panel title="Lançamentos" description="Atrasados em vermelho, previstos em azul.">
        <StTable
          data={filtrados}
          columns={COLUNAS}
          getRowId={(l) => l.id}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar descrição ou categoria"
          pageSize={10}
          caption="Lançamentos financeiros do período filtrado"
          emptyMessage="Nenhum lançamento para os filtros selecionados."
          getRowTone={(l) =>
            l.status === "Atrasado" ? "danger" : l.status === "Previsto" ? "info" : null
          }
          statusContent={({ total }) => `${formatarNumero(total)} lançamentos — saldo na última linha`}
        />
      </Panel>
    </DashboardFrame>
  );
}
