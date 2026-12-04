import { useMemo, useState } from "react";
import { Clock, PackageCheck, Truck, TriangleAlert } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StLineChart } from "@/components/charts/st-line-chart";
import { StDonutChart } from "@/components/charts/st-donut-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelDateRangeCalendar } from "@/components/inputs/floating-label-date-range-calendar";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import {
  CENTROS,
  ENTREGAS,
  OPERACOES_FIM,
  OPERACOES_INICIO,
  STATUS_ENTREGA,
  TRANSPORTADORAS,
  type Entrega,
  type StatusEntrega,
} from "@/demos/_shared/data/dashboards/operacoes";
import { chaveMes, mesesEntre, rotuloMes } from "@/demos/_shared/data/dashboards/_gerador";
import {
  ChartPanel,
  DashboardFrame,
  DashboardGrid,
  Panel,
  StatusBadge,
  contarFiltrosAtivos,
  formatarData,
  formatarDecimal,
  formatarMoeda,
  formatarNumero,
  formatarPercentual,
  type DashboardBaseProps,
  type StatusTone,
} from "./dashboard-kit";

interface Periodo {
  startDate: string | null;
  endDate: string | null;
}
const PERIODO_PADRAO: Periodo = { startDate: OPERACOES_INICIO, endDate: OPERACOES_FIM };

const TOM: Record<StatusEntrega, StatusTone> = {
  "Entregue no prazo": "sucesso",
  "Entregue com atraso": "alerta",
  "Em rota": "info",
  Ocorrência: "perigo",
};

const COLUNAS: StTableColumnDef<Entrega>[] = [
  { accessorKey: "id", header: "Remessa" },
  { accessorKey: "data", header: "Saída", cell: ({ row }) => formatarData(row.original.data) },
  { accessorKey: "centro", header: "Centro" },
  { accessorKey: "transportadora", header: "Transportadora" },
  { accessorKey: "cidade", header: "Destino" },
  {
    accessorKey: "duracao",
    header: "Dias / prazo",
    cell: ({ row }) => `${row.original.duracao} / ${row.original.prazo}`,
    meta: { numeric: true, align: "right" },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge tone={TOM[row.original.status]}>{row.original.status}</StatusBadge>,
  },
  {
    accessorKey: "custo",
    header: "Frete",
    cell: ({ getValue }) => formatarMoeda(Number(getValue())),
    meta: { numeric: true, align: "right" },
  },
];

export interface OperacoesDashboardProps extends DashboardBaseProps {
  entregas?: Entrega[];
}

/** Dashboard de logística: SLA de entregas, custo de frete e ocorrências. */
export function OperacoesDashboard({ entregas = ENTREGAS, theme, ...frame }: OperacoesDashboardProps) {
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_PADRAO);
  const [centros, setCentros] = useState<string[]>([]);
  const [transportadora, setTransportadora] = useState<string | null>(null);
  const [status, setStatus] = useState<string[]>([]);

  const filtradas = useMemo(
    () =>
      entregas.filter(
        (e) =>
          (!periodo.startDate || e.data >= periodo.startDate) &&
          (!periodo.endDate || e.data <= periodo.endDate) &&
          (centros.length === 0 || centros.includes(e.centro)) &&
          (!transportadora || e.transportadora === transportadora) &&
          (status.length === 0 || status.includes(e.status)),
      ),
    [entregas, periodo, centros, transportadora, status],
  );

  const concluidas = filtradas.filter((e) => e.status.startsWith("Entregue"));
  const noPrazo = concluidas.filter((e) => e.status === "Entregue no prazo").length;
  const sla = concluidas.length ? (noPrazo / concluidas.length) * 100 : 0;
  const tempoMedio = concluidas.length ? concluidas.reduce((s, e) => s + e.duracao, 0) / concluidas.length : 0;
  const custoMedio = filtradas.length ? filtradas.reduce((s, e) => s + e.custo, 0) / filtradas.length : 0;
  const ocorrencias = filtradas.filter((e) => e.status === "Ocorrência").length;

  const meses = useMemo(
    () => mesesEntre(chaveMes(periodo.startDate ?? OPERACOES_INICIO), chaveMes(periodo.endDate ?? OPERACOES_FIM)),
    [periodo],
  );
  const slaMensal = meses.map((m) => {
    const c = concluidas.filter((e) => chaveMes(e.data) === m);
    return c.length ? Math.round((c.filter((e) => e.status === "Entregue no prazo").length / c.length) * 1000) / 10 : 0;
  });

  const porCentro = CENTROS.map((nome) => ({ nome, total: filtradas.filter((e) => e.centro === nome).length })).filter(
    (c) => c.total > 0,
  );
  const porStatus = STATUS_ENTREGA.map((s) => ({ name: s, value: filtradas.filter((e) => e.status === s).length })).filter(
    (s) => s.value > 0,
  );

  const filtrosAtivos = contarFiltrosAtivos([periodo, centros, transportadora, status], [PERIODO_PADRAO, [], null, []]);

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel de operações"
      description="Cumprimento de prazo, custo de frete e ocorrências das entregas."
      icon={<Truck />}
      filters={
        <>
          <FloatingLabelDateRangeCalendar
            label="Período de saída"
            value={periodo}
            onChange={setPeriodo}
            minDate={OPERACOES_INICIO}
            maxDate={OPERACOES_FIM}
          />
          <FloatingLabelMultiSelect
            label="Centros de distribuição"
            options={CENTROS}
            value={centros}
            onChange={(v) => setCentros(v as string[])}
            showSelectAllButtons
          />
          <FloatingLabelAutocomplete
            label="Transportadora"
            options={TRANSPORTADORAS}
            value={transportadora}
            onChange={(v) => setTransportadora(v ? String(v) : null)}
            clearable
          />
          <FloatingLabelMultiSelect
            label="Status"
            options={STATUS_ENTREGA}
            value={status}
            onChange={(v) => setStatus(v as string[])}
            maxVisibleBadges={1}
          />
        </>
      }
      onResetFilters={() => {
        setPeriodo(PERIODO_PADRAO);
        setCentros([]);
        setTransportadora(null);
        setStatus([]);
      }}
      activeFilters={filtrosAtivos}
      status={`Exibindo ${formatarNumero(filtradas.length)} de ${formatarNumero(entregas.length)} remessas.`}
    >
      <section aria-label="Indicadores de operações" className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StIndicatorCard title="Remessas" value={formatarNumero(filtradas.length)} meta="Saídas no período" iconSrc={<Truck aria-hidden="true" />} />
        <StIndicatorCard
          title="Entregas no prazo"
          value={formatarPercentual(sla)}
          meta={`${formatarNumero(noPrazo)} de ${formatarNumero(concluidas.length)} concluídas`}
          iconSrc={<PackageCheck aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
        <StIndicatorCard
          title="Tempo médio"
          value={`${formatarDecimal(tempoMedio)} dias`}
          meta={`Frete médio ${formatarMoeda(custoMedio)}`}
          iconSrc={<Clock aria-hidden="true" />}
          accent="bg-sky-500/10 text-sky-600"
          leftBorderColor="border-l-sky-500"
        />
        <StIndicatorCard
          title="Ocorrências"
          value={formatarNumero(ocorrencias)}
          meta="Extravio, avaria ou endereço inválido"
          iconSrc={<TriangleAlert aria-hidden="true" />}
          accent="bg-rose-500/10 text-rose-600"
          leftBorderColor="border-l-rose-500"
        />
      </section>

      <DashboardGrid cols={3}>
        <ChartPanel
          className="@3xl:col-span-2"
          title="Entregas no prazo por mês"
          summary={meses.map((m, i) => `${rotuloMes(m)}: ${formatarDecimal(slaMensal[i] ?? 0)}%`).join("; ")}
        >
          <StLineChart
            colorMode={theme}
            style={{ height: 280 }}
            theme="teal"
            data={{ labels: meses.map(rotuloMes), series: [{ name: "% no prazo", values: slaMensal }] }}
            formatValue={(v) => formatarPercentual(v)}
          />
        </ChartPanel>
        <ChartPanel title="Status das remessas" summary={porStatus.map((s) => `${s.name}: ${s.value}`).join("; ")}>
          <StDonutChart
            style={{ height: 280 }}
            data={porStatus}
            name="Status das remessas"
            colors={["#10b981", "#f59e0b", "#3b82f6", "#ef4444"]}
            totalLabel="Remessas"
            theme={theme}
          />
        </ChartPanel>
      </DashboardGrid>

      <ChartPanel title="Remessas por centro" summary={porCentro.map((c) => `${c.nome}: ${c.total}`).join("; ")}>
        <StBarChart
          style={{ height: 260 }}
          data={{ labels: porCentro.map((c) => c.nome), series: [{ name: "Remessas", data: porCentro.map((c) => c.total) }] }}
          theme={theme}
        />
      </ChartPanel>

      <Panel title="Remessas">
        <StTable
          data={filtradas}
          columns={COLUNAS}
          getRowId={(e) => e.id}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar remessa, destino ou transportadora"
          pageSize={8}
          caption="Remessas filtradas"
          emptyMessage="Nenhuma remessa para os filtros selecionados."
        />
      </Panel>
    </DashboardFrame>
  );
}
