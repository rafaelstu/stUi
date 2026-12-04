import { useMemo, useState } from "react";
import { BedDouble, HeartPulse, Smile, Timer } from "lucide-react";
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
  ATENDIMENTOS,
  CONVENIOS,
  ESPECIALIDADES,
  LEITOS,
  PRIORIDADES,
  SAUDE_FIM,
  SAUDE_INICIO,
  UNIDADES_SAUDE,
  type Atendimento,
  type Prioridade,
} from "@/demos/_shared/data/dashboards/saude";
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
  formatarNumero,
  formatarPercentual,
  type DashboardBaseProps,
  type StatusTone,
} from "./dashboard-kit";

interface Periodo {
  startDate: string | null;
  endDate: string | null;
}
const PERIODO_PADRAO: Periodo = { startDate: SAUDE_INICIO, endDate: SAUDE_FIM };

const TOM: Record<Prioridade, StatusTone> = {
  Emergência: "perigo",
  Urgência: "alerta",
  "Pouco urgente": "info",
  "Não urgente": "neutro",
};

const COLUNAS: StTableColumnDef<Atendimento>[] = [
  { accessorKey: "id", header: "Atendimento" },
  { accessorKey: "data", header: "Data", cell: ({ row }) => formatarData(row.original.data) },
  { accessorKey: "unidade", header: "Unidade" },
  { accessorKey: "especialidade", header: "Especialidade" },
  { accessorKey: "convenio", header: "Convênio" },
  {
    accessorKey: "prioridade",
    header: "Prioridade",
    cell: ({ row }) => <StatusBadge tone={TOM[row.original.prioridade]}>{row.original.prioridade}</StatusBadge>,
  },
  {
    accessorKey: "espera",
    header: "Espera",
    cell: ({ getValue }) => `${getValue()} min`,
    meta: { numeric: true, align: "right" },
  },
  {
    accessorKey: "internado",
    header: "Internação",
    cell: ({ row }) => (row.original.internado ? "Sim" : "Não"),
  },
];

export interface SaudeDashboardProps extends DashboardBaseProps {
  atendimentos?: Atendimento[];
}

/** Dashboard hospitalar: volume, espera, ocupação de leitos e satisfação. */
export function SaudeDashboard({ atendimentos = ATENDIMENTOS, theme, ...frame }: SaudeDashboardProps) {
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_PADRAO);
  const [unidades, setUnidades] = useState<string[]>([]);
  const [especialidade, setEspecialidade] = useState<string | null>(null);
  const [convenios, setConvenios] = useState<string[]>([]);

  const filtrados = useMemo(
    () =>
      atendimentos.filter(
        (a) =>
          (!periodo.startDate || a.data >= periodo.startDate) &&
          (!periodo.endDate || a.data <= periodo.endDate) &&
          (unidades.length === 0 || unidades.includes(a.unidade)) &&
          (!especialidade || a.especialidade === especialidade) &&
          (convenios.length === 0 || convenios.includes(a.convenio)),
      ),
    [atendimentos, periodo, unidades, especialidade, convenios],
  );

  const espera = filtrados.length ? filtrados.reduce((s, a) => s + a.espera, 0) / filtrados.length : 0;
  const avaliados = filtrados.filter((a) => a.nota > 0);
  const satisfacao = avaliados.length ? avaliados.reduce((s, a) => s + a.nota, 0) / avaliados.length : 0;
  const internados = filtrados.filter((a) => a.internado).length;
  const leitos = (unidades.length ? unidades : UNIDADES_SAUDE).reduce((s, u) => s + (LEITOS[u] ?? 0), 0);
  // Estimativa de exemplo: cada internação da amostra representa 20 reais, com 4 dias de permanência.
  const dias = Math.max(1, mesesEntre(chaveMes(periodo.startDate ?? SAUDE_INICIO), chaveMes(periodo.endDate ?? SAUDE_FIM)).length * 30);
  const ocupacao = leitos ? Math.min(100, ((internados * 20 * 4) / (leitos * dias)) * 100) : 0;

  const meses = useMemo(
    () => mesesEntre(chaveMes(periodo.startDate ?? SAUDE_INICIO), chaveMes(periodo.endDate ?? SAUDE_FIM)),
    [periodo],
  );
  const porMes = meses.map((m) => filtrados.filter((a) => chaveMes(a.data) === m).length);
  const porEspecialidade = ESPECIALIDADES.map((nome) => ({
    nome,
    total: filtrados.filter((a) => a.especialidade === nome).length,
  })).sort((a, b) => a.total - b.total);
  const porConvenio = CONVENIOS.map((c) => ({ name: c, value: filtrados.filter((a) => a.convenio === c).length })).filter(
    (c) => c.value > 0,
  );
  const esperaPrioridade = PRIORIDADES.map((p) => {
    const g = filtrados.filter((a) => a.prioridade === p);
    return g.length ? Math.round(g.reduce((s, a) => s + a.espera, 0) / g.length) : 0;
  });

  const filtrosAtivos = contarFiltrosAtivos([periodo, unidades, especialidade, convenios], [PERIODO_PADRAO, [], null, []]);

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel assistencial"
      description="Atendimentos, tempo de espera, internações e satisfação dos pacientes."
      icon={<HeartPulse />}
      filters={
        <>
          <FloatingLabelDateRangeCalendar label="Período" value={periodo} onChange={setPeriodo} minDate={SAUDE_INICIO} maxDate={SAUDE_FIM} />
          <FloatingLabelMultiSelect label="Unidades" options={UNIDADES_SAUDE} value={unidades} onChange={(v) => setUnidades(v as string[])} showSelectAllButtons />
          <FloatingLabelAutocomplete
            label="Especialidade"
            options={ESPECIALIDADES}
            value={especialidade}
            onChange={(v) => setEspecialidade(v ? String(v) : null)}
            clearable
          />
          <FloatingLabelMultiSelect label="Convênio" options={CONVENIOS} value={convenios} onChange={(v) => setConvenios(v as string[])} />
        </>
      }
      onResetFilters={() => {
        setPeriodo(PERIODO_PADRAO);
        setUnidades([]);
        setEspecialidade(null);
        setConvenios([]);
      }}
      activeFilters={filtrosAtivos}
      status={`Exibindo ${formatarNumero(filtrados.length)} de ${formatarNumero(atendimentos.length)} atendimentos.`}
    >
      <section aria-label="Indicadores assistenciais" className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StIndicatorCard title="Atendimentos" value={formatarNumero(filtrados.length)} meta="No período" iconSrc={<HeartPulse aria-hidden="true" />} />
        <StIndicatorCard
          title="Espera média"
          value={`${formatarNumero(espera)} min`}
          meta="Da chegada ao primeiro atendimento"
          iconSrc={<Timer aria-hidden="true" />}
          accent="bg-amber-500/10 text-amber-600"
          leftBorderColor="border-l-amber-500"
        />
        <StIndicatorCard
          title="Ocupação de leitos"
          value={formatarPercentual(ocupacao)}
          meta={`${formatarNumero(internados)} internações · ${formatarNumero(leitos)} leitos`}
          iconSrc={<BedDouble aria-hidden="true" />}
          accent="bg-sky-500/10 text-sky-600"
          leftBorderColor="border-l-sky-500"
          textModal="Estimativa de exemplo: cada internação da amostra representa 20 internações reais, com 4 dias de permanência, sobre os leitos das unidades selecionadas."
        />
        <StIndicatorCard
          title="Satisfação"
          value={`${formatarDecimal(satisfacao)} / 5`}
          meta={`${formatarNumero(avaliados.length)} avaliações`}
          iconSrc={<Smile aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
      </section>

      <DashboardGrid cols={3}>
        <ChartPanel
          className="@3xl:col-span-2"
          title="Atendimentos por mês"
          summary={meses.map((m, i) => `${rotuloMes(m)}: ${porMes[i]}`).join("; ")}
        >
          <StLineChart
            colorMode={theme}
            style={{ height: 280 }}
            theme="teal"
            data={{ labels: meses.map(rotuloMes), series: [{ name: "Atendimentos", values: porMes }] }}
            formatValue={formatarNumero}
          />
        </ChartPanel>
        <ChartPanel title="Convênios" summary={porConvenio.map((c) => `${c.name}: ${c.value}`).join("; ")}>
          <StDonutChart style={{ height: 280 }} data={porConvenio} name="Convênios" totalLabel="Atendimentos" theme={theme} />
        </ChartPanel>
      </DashboardGrid>

      <DashboardGrid>
        <ChartPanel title="Atendimentos por especialidade" summary={porEspecialidade.map((e) => `${e.nome}: ${e.total}`).join("; ")}>
          <StBarChart
            theme={theme}
            style={{ height: 280 }}
            orientation="horizontal"
            data={{ labels: porEspecialidade.map((e) => e.nome), series: [{ name: "Atendimentos", data: porEspecialidade.map((e) => e.total) }] }}
          />
        </ChartPanel>
        <ChartPanel title="Espera média por prioridade (min)" summary={PRIORIDADES.map((p, i) => `${p}: ${esperaPrioridade[i]} min`).join("; ")}>
          <StBarChart
            style={{ height: 280 }}
            data={{ labels: PRIORIDADES, series: [{ name: "Minutos", data: esperaPrioridade }] }}
            theme={theme}
          />
        </ChartPanel>
      </DashboardGrid>

      <Panel title="Atendimentos">
        <StTable
          data={filtrados}
          columns={COLUNAS}
          getRowId={(a) => a.id}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar atendimento ou especialidade"
          pageSize={8}
          caption="Atendimentos filtrados"
          emptyMessage="Nenhum atendimento para os filtros selecionados."
        />
      </Panel>
    </DashboardFrame>
  );
}
