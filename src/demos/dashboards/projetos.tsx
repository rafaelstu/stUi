import { useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, ClipboardList, Flame, FolderKanban } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StKanban, type StKanbanColumn, type StKanbanItem } from "@/components/st-kanban";
import { StEventCalendar, type StEventCalendarItem, type StEventCalendarLegend } from "@/components/st-event-calendar";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelDateRangeCalendar } from "@/components/inputs/floating-label-date-range-calendar";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import {
  PRIORIDADES_TAREFA,
  PROJETOS,
  PROJETOS_FIM,
  PROJETOS_HOJE,
  PROJETOS_INICIO,
  RESPONSAVEIS,
  STATUS_TAREFA,
  TAREFAS,
  type PrioridadeTarefa,
  type StatusTarefa,
  type Tarefa,
} from "@/demos/_shared/data/dashboards/projetos";
import {
  ChartPanel,
  DashboardFrame,
  Panel,
  PersonCell,
  StatusBadge,
  contarFiltrosAtivos,
  formatarData,
  formatarNumero,
  formatarPercentual,
  type DashboardBaseProps,
  type StatusTone,
} from "./dashboard-kit";

interface Periodo {
  startDate: string | null;
  endDate: string | null;
}
const PERIODO_PADRAO: Periodo = { startDate: PROJETOS_INICIO, endDate: PROJETOS_FIM };

const TOM: Record<PrioridadeTarefa, StatusTone> = { Alta: "perigo", Média: "alerta", Baixa: "neutro" };
const COR_PRIORIDADE: Record<PrioridadeTarefa, string> = {
  Alta: "var(--color-destructive)",
  Média: "var(--color-chart-4)",
  Baixa: "var(--color-muted-foreground)",
};
const NOME_STATUS = Object.fromEntries(STATUS_TAREFA.map((s) => [s.id, s.titulo])) as Record<StatusTarefa, string>;

const COLUNAS_KANBAN: StKanbanColumn[] = STATUS_TAREFA.map((s) => ({ id: s.id, title: s.titulo, color: s.cor }));
const LEGENDAS: StEventCalendarLegend[] = PRIORIDADES_TAREFA.map((p) => ({
  id: p,
  label: `Prioridade ${p.toLowerCase()}`,
  color: COR_PRIORIDADE[p],
}));

const atrasada = (t: Tarefa) => t.status !== "concluido" && t.entrega < PROJETOS_HOJE;

const COLUNAS: StTableColumnDef<Tarefa>[] = [
  { accessorKey: "codigo", header: "Código" },
  { accessorKey: "titulo", header: "Tarefa" },
  { accessorKey: "projeto", header: "Projeto" },
  {
    accessorKey: "responsavel",
    header: "Responsável",
    cell: ({ row }) => <PersonCell nome={row.original.responsavel} />,
  },
  { accessorKey: "status", header: "Status", cell: ({ row }) => NOME_STATUS[row.original.status] },
  {
    accessorKey: "prioridade",
    header: "Prioridade",
    cell: ({ row }) => <StatusBadge tone={TOM[row.original.prioridade]}>{row.original.prioridade}</StatusBadge>,
  },
  {
    accessorKey: "entrega",
    header: "Entrega",
    cell: ({ row }) => (
      <span>
        {formatarData(row.original.entrega)}
        {atrasada(row.original) ? <span className="ms-1 text-xs font-medium text-destructive">(atrasada)</span> : null}
      </span>
    ),
  },
  { accessorKey: "pontos", header: "Pontos", meta: { numeric: true, align: "right" } },
];

export interface ProjetosDashboardProps extends DashboardBaseProps {
  tarefas?: Tarefa[];
}

/** Gestão de projetos: quadro kanban, calendário de entregas e tabela de tarefas. */
export function ProjetosDashboard({ tarefas: iniciais = TAREFAS, theme, ...frame }: ProjetosDashboardProps) {
  const [tarefas, setTarefas] = useState(iniciais);
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_PADRAO);
  const [projetos, setProjetos] = useState<string[]>([]);
  const [responsavel, setResponsavel] = useState<string | null>(null);
  const [prioridades, setPrioridades] = useState<string[]>([]);

  const filtradas = useMemo(
    () =>
      tarefas.filter(
        (t) =>
          (!periodo.startDate || t.entrega >= periodo.startDate) &&
          (!periodo.endDate || t.entrega <= periodo.endDate) &&
          (projetos.length === 0 || projetos.includes(t.projeto)) &&
          (!responsavel || t.responsavel === responsavel) &&
          (prioridades.length === 0 || prioridades.includes(t.prioridade)),
      ),
    [tarefas, periodo, projetos, responsavel, prioridades],
  );

  const concluidas = filtradas.filter((t) => t.status === "concluido").length;
  const atrasadas = filtradas.filter(atrasada).length;
  const pontosAbertos = filtradas.filter((t) => t.status !== "concluido").reduce((s, t) => s + t.pontos, 0);

  const cards = useMemo<StKanbanItem[]>(
    () =>
      filtradas.map((t) => ({
        id: t.id,
        columnId: t.status,
        title: t.titulo,
        label: t.projeto,
        badge: formatarData(t.entrega).slice(0, 5),
        assignee: { name: t.responsavel },
        code: t.codigo,
        dotColor: COR_PRIORIDADE[t.prioridade],
        highlight: atrasada(t),
        tags: [{ label: `${t.pontos} pts` }, { label: t.prioridade }],
      })),
    [filtradas],
  );

  const eventos = useMemo<StEventCalendarItem[]>(
    () =>
      filtradas.map((t) => ({
        id: t.id,
        date: t.inicio,
        endDate: t.entrega,
        title: `${t.codigo} ${t.titulo}`,
        legendId: t.prioridade,
      })),
    [filtradas],
  );

  const cargaPorPessoa = RESPONSAVEIS.map((nome) => ({
    nome,
    pontos: filtradas.filter((t) => t.responsavel === nome && t.status !== "concluido").reduce((s, t) => s + t.pontos, 0),
  }));

  const filtrosAtivos = contarFiltrosAtivos([periodo, projetos, responsavel, prioridades], [PERIODO_PADRAO, [], null, []]);

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel de projetos"
      description="Quadro de tarefas, calendário de entregas e carga da equipe. Arraste os cards para mudar o status."
      metadata={`Hoje: ${formatarData(PROJETOS_HOJE)}`}
      icon={<FolderKanban />}
      filters={
        <>
          <FloatingLabelDateRangeCalendar label="Entrega no período" value={periodo} onChange={setPeriodo} minDate={PROJETOS_INICIO} maxDate={PROJETOS_FIM} />
          <FloatingLabelMultiSelect label="Projetos" options={PROJETOS} value={projetos} onChange={(v) => setProjetos(v as string[])} showSelectAllButtons />
          <FloatingLabelAutocomplete
            label="Responsável"
            options={RESPONSAVEIS}
            value={responsavel}
            onChange={(v) => setResponsavel(v ? String(v) : null)}
            clearable
          />
          <FloatingLabelMultiSelect label="Prioridade" options={PRIORIDADES_TAREFA} value={prioridades} onChange={(v) => setPrioridades(v as string[])} />
        </>
      }
      onResetFilters={() => {
        setPeriodo(PERIODO_PADRAO);
        setProjetos([]);
        setResponsavel(null);
        setPrioridades([]);
      }}
      activeFilters={filtrosAtivos}
      status={`Exibindo ${formatarNumero(filtradas.length)} de ${formatarNumero(tarefas.length)} tarefas.`}
    >
      <section aria-label="Indicadores de projetos" className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StIndicatorCard title="Tarefas" value={formatarNumero(filtradas.length)} meta="Com entrega no período" iconSrc={<ClipboardList aria-hidden="true" />} />
        <StIndicatorCard
          title="Concluídas"
          value={formatarPercentual(filtradas.length ? (concluidas / filtradas.length) * 100 : 0)}
          meta={`${formatarNumero(concluidas)} de ${formatarNumero(filtradas.length)}`}
          iconSrc={<CheckCircle2 aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
        <StIndicatorCard
          title="Atrasadas"
          value={formatarNumero(atrasadas)}
          meta="Abertas com entrega vencida"
          iconSrc={<Flame aria-hidden="true" />}
          accent="bg-rose-500/10 text-rose-600"
          leftBorderColor="border-l-rose-500"
        />
        <StIndicatorCard
          title="Pontos em aberto"
          value={formatarNumero(pontosAbertos)}
          meta="Esforço restante"
          iconSrc={<CalendarClock aria-hidden="true" />}
          accent="bg-sky-500/10 text-sky-600"
          leftBorderColor="border-l-sky-500"
        />
      </section>

      <Panel title="Quadro" description="Cards destacados estão atrasados.">
        <StKanban
          aria-label="Quadro de tarefas"
          columns={COLUNAS_KANBAN}
          items={cards}
          onCardMove={(card, info) => {
            const novoStatus = String(info.toColumn.id) as StatusTarefa;
            setTarefas((prev) => prev.map((t) => (t.id === card.id ? { ...t, status: novoStatus } : t)));
          }}
          className="min-h-[360px]"
        />
      </Panel>

      <Panel title="Calendário de entregas" description="Cada tarefa ocupa os dias do início até a entrega.">
        <StEventCalendar items={eventos} legends={LEGENDAS} defaultMonth="2026-11-01" />
      </Panel>

      <ChartPanel
        title="Carga por pessoa"
        description="Pontos de tarefas em aberto."
        summary={cargaPorPessoa.map((c) => `${c.nome}: ${c.pontos} pontos`).join("; ")}
      >
        <StBarChart
          style={{ height: 240 }}
          data={{ labels: cargaPorPessoa.map((c) => c.nome), series: [{ name: "Pontos", data: cargaPorPessoa.map((c) => c.pontos) }] }}
          theme={theme}
        />
      </ChartPanel>

      <Panel title="Tarefas">
        <StTable
          data={filtradas}
          columns={COLUNAS}
          getRowId={(t) => String(t.id)}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar tarefa, projeto ou pessoa"
          pageSize={8}
          caption="Tarefas filtradas"
          emptyMessage="Nenhuma tarefa para os filtros selecionados."
        />
      </Panel>
    </DashboardFrame>
  );
}
