import { useMemo, useState } from "react";
import { CalendarCheck, GraduationCap, Percent, Users } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StLineChart } from "@/components/charts/st-line-chart";
import { StDonutChart } from "@/components/charts/st-donut-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelQuadrimestre } from "@/components/inputs/floating-label-quadrimestre";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import {
  CURSOS,
  DESEMPENHOS,
  FREQUENCIA_MINIMA,
  MEDIA_MINIMA,
  QUADRIMESTRES,
  QUADRIMESTRE_PADRAO,
  TURNOS,
  type Desempenho,
} from "@/demos/_shared/data/dashboards/educacao";
import {
  ChartPanel,
  DashboardFrame,
  DashboardGrid,
  Panel,
  PersonCell,
  StatusBadge,
  contarFiltrosAtivos,
  formatarDecimal,
  formatarNumero,
  formatarPercentual,
  type DashboardBaseProps,
} from "./dashboard-kit";

type Situacao = "Aprovado" | "Em recuperação" | "Reprovado por faltas";

function situacaoDe(d: Desempenho): Situacao {
  if (d.frequencia < FREQUENCIA_MINIMA) return "Reprovado por faltas";
  return d.media >= MEDIA_MINIMA ? "Aprovado" : "Em recuperação";
}
const TOM = { Aprovado: "sucesso", "Em recuperação": "alerta", "Reprovado por faltas": "perigo" } as const;
const SITUACOES: Situacao[] = ["Aprovado", "Em recuperação", "Reprovado por faltas"];
const rotuloQuad = (q: string) => `${q.slice(5)} de ${q.slice(0, 4)}`;
const media = (lista: Desempenho[], campo: "media" | "frequencia") =>
  lista.length ? lista.reduce((s, d) => s + d[campo], 0) / lista.length : 0;

const COLUNAS: StTableColumnDef<Desempenho>[] = [
  {
    accessorKey: "aluno",
    header: "Aluno(a)",
    cell: ({ row }) => <PersonCell nome={row.original.aluno} detalhe={`Turma ${row.original.turma}`} />,
  },
  { accessorKey: "curso", header: "Curso" },
  { accessorKey: "turno", header: "Turno" },
  {
    accessorKey: "media",
    header: "Média",
    cell: ({ getValue }) => formatarDecimal(Number(getValue())),
    meta: { numeric: true, align: "right" },
  },
  {
    accessorKey: "frequencia",
    header: "Frequência",
    cell: ({ getValue }) => `${getValue()}%`,
    meta: { numeric: true, align: "right" },
  },
  {
    id: "situacao",
    header: "Situação",
    accessorFn: situacaoDe,
    cell: ({ row }) => {
      const s = situacaoDe(row.original);
      return <StatusBadge tone={TOM[s]}>{s}</StatusBadge>;
    },
  },
];

export interface EducacaoDashboardProps extends DashboardBaseProps {
  desempenhos?: Desempenho[];
}

/** Dashboard escolar com períodos quadrimestrais. */
export function EducacaoDashboard({ desempenhos = DESEMPENHOS, theme, ...frame }: EducacaoDashboardProps) {
  const [quadrimestre, setQuadrimestre] = useState(QUADRIMESTRE_PADRAO);
  const [cursos, setCursos] = useState<string[]>([]);
  const [turnos, setTurnos] = useState<string[]>([]);
  const [turma, setTurma] = useState<string | null>(null);

  const turmas = useMemo(() => [...new Set(desempenhos.map((d) => d.turma))].sort(), [desempenhos]);

  // Recorte sem o quadrimestre: alimenta a evolução histórica.
  const recorte = useMemo(
    () =>
      desempenhos.filter(
        (d) =>
          (cursos.length === 0 || cursos.includes(d.curso)) &&
          (turnos.length === 0 || turnos.includes(d.turno)) &&
          (!turma || d.turma === turma),
      ),
    [desempenhos, cursos, turnos, turma],
  );
  const atuais = useMemo(() => recorte.filter((d) => d.quadrimestre === quadrimestre), [recorte, quadrimestre]);

  const aprovados = atuais.filter((d) => situacaoDe(d) === "Aprovado").length;
  const evolucao = QUADRIMESTRES.map((q) => media(recorte.filter((d) => d.quadrimestre === q), "media"));
  const porCurso = CURSOS.map((nome) => ({ nome, media: media(atuais.filter((d) => d.curso === nome), "media") })).filter(
    (c) => c.media > 0,
  );
  const porSituacao = SITUACOES.map((s) => ({ name: s, value: atuais.filter((d) => situacaoDe(d) === s).length })).filter(
    (s) => s.value > 0,
  );

  const filtrosAtivos = contarFiltrosAtivos([quadrimestre, cursos, turnos, turma], [QUADRIMESTRE_PADRAO, [], [], null]);

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel pedagógico"
      description="Desempenho, frequência e situação dos alunos por quadrimestre."
      metadata={`Aprovação: média ≥ ${MEDIA_MINIMA} e frequência ≥ ${FREQUENCIA_MINIMA}%`}
      icon={<GraduationCap />}
      filters={
        <>
          <FloatingLabelQuadrimestre
            label="Quadrimestre"
            value={quadrimestre}
            onChange={setQuadrimestre}
            minDate={new Date(2025, 0, 1)}
            maxDate={new Date(2026, 11, 31)}
          />
          <FloatingLabelMultiSelect label="Cursos" options={CURSOS} value={cursos} onChange={(v) => setCursos(v as string[])} showSelectAllButtons />
          <FloatingLabelMultiSelect label="Turnos" options={TURNOS} value={turnos} onChange={(v) => setTurnos(v as string[])} />
          <FloatingLabelAutocomplete label="Turma" options={turmas} value={turma} onChange={(v) => setTurma(v ? String(v) : null)} clearable />
        </>
      }
      onResetFilters={() => {
        setQuadrimestre(QUADRIMESTRE_PADRAO);
        setCursos([]);
        setTurnos([]);
        setTurma(null);
      }}
      activeFilters={filtrosAtivos}
      status={`${formatarNumero(atuais.length)} alunos no ${rotuloQuad(quadrimestre)} quadrimestre.`}
    >
      <section aria-label="Indicadores pedagógicos" className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <StIndicatorCard title="Alunos" value={formatarNumero(atuais.length)} meta={rotuloQuad(quadrimestre)} iconSrc={<Users aria-hidden="true" />} />
        <StIndicatorCard
          title="Média geral"
          value={formatarDecimal(media(atuais, "media"))}
          meta={`Mínima para aprovação: ${MEDIA_MINIMA}`}
          iconSrc={<GraduationCap aria-hidden="true" />}
          accent="bg-sky-500/10 text-sky-600"
          leftBorderColor="border-l-sky-500"
        />
        <StIndicatorCard
          title="Frequência média"
          value={formatarPercentual(media(atuais, "frequencia"), 0)}
          meta={`Mínima: ${FREQUENCIA_MINIMA}%`}
          iconSrc={<CalendarCheck aria-hidden="true" />}
          accent="bg-amber-500/10 text-amber-600"
          leftBorderColor="border-l-amber-500"
        />
        <StIndicatorCard
          title="Aprovação"
          value={formatarPercentual(atuais.length ? (aprovados / atuais.length) * 100 : 0)}
          meta={`${formatarNumero(aprovados)} aprovados`}
          iconSrc={<Percent aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
      </section>

      <DashboardGrid cols={3}>
        <ChartPanel
          className="@3xl:col-span-2"
          title="Média por quadrimestre"
          description="Histórico dos filtros de curso, turno e turma."
          summary={QUADRIMESTRES.map((q, i) => `${q}: ${formatarDecimal(evolucao[i] ?? 0)}`).join("; ")}
        >
          <StLineChart
            colorMode={theme}
            style={{ height: 280 }}
            theme="teal"
            data={{ labels: QUADRIMESTRES, series: [{ name: "Média", values: evolucao.map((v) => Math.round(v * 10) / 10) }] }}
            formatValue={(v) => formatarDecimal(v)}
          />
        </ChartPanel>
        <ChartPanel title="Situação dos alunos" summary={porSituacao.map((s) => `${s.name}: ${s.value}`).join("; ")}>
          <StDonutChart
            style={{ height: 280 }}
            data={porSituacao}
            name="Situação dos alunos"
            colors={["#10b981", "#f59e0b", "#ef4444"]}
            totalLabel="Alunos"
            theme={theme}
          />
        </ChartPanel>
      </DashboardGrid>

      <ChartPanel title="Média por curso" summary={porCurso.map((c) => `${c.nome}: ${formatarDecimal(c.media)}`).join("; ")}>
        <StBarChart
          style={{ height: 260 }}
          meta={MEDIA_MINIMA}
          metaLabel="Média mínima"
          valueFormatter={(v) => formatarDecimal(Number(v))}
          data={{ labels: porCurso.map((c) => c.nome), series: [{ name: "Média", data: porCurso.map((c) => Math.round(c.media * 10) / 10) }] }}
          theme={theme}
        />
      </ChartPanel>

      <Panel title="Desempenho dos alunos">
        <StTable
          data={atuais}
          columns={COLUNAS}
          getRowId={(d) => d.id}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar aluno, curso ou turma"
          pageSize={8}
          caption="Desempenho dos alunos no quadrimestre selecionado"
          emptyMessage="Nenhum aluno para os filtros selecionados."
        />
      </Panel>
    </DashboardFrame>
  );
}
