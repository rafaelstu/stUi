import { useMemo, useState } from "react";
import { Cake, UserMinus, UserPlus, Users, UsersRound } from "lucide-react";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StPyramidChart } from "@/components/charts/st-pyramid-chart";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StDonutChart } from "@/components/charts/st-donut-chart";
import { StLineChart } from "@/components/charts/st-line-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelCalendar } from "@/components/inputs/floating-label-calendar";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import {
  COLABORADORES,
  CONTRATOS,
  DEPARTAMENTOS,
  FAIXAS_ETARIAS,
  REFERENCIA_PADRAO_RH,
  UNIDADES_RH,
  type Colaborador,
  type TipoContrato,
} from "@/demos/_shared/data/dashboards/rh";
import { paraIsoData, rotuloMes } from "@/demos/_shared/data/dashboards/_gerador";
import {
  ChartPanel,
  DashboardFrame,
  DashboardGrid,
  Panel,
  PersonCell,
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

const TOM_CONTRATO: Record<TipoContrato, StatusTone> = {
  CLT: "sucesso",
  PJ: "info",
  Estágio: "alerta",
  Temporário: "neutro",
};

const OPCOES_DEPARTAMENTO = DEPARTAMENTOS.map((d) => d.nome);

/** "MM/AAAA" → último dia do mês em ISO, ou `null` se incompleto. */
function fimDoMes(referencia: string): string | null {
  const match = referencia.match(/^(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const mes = Number(match[1]);
  const ano = Number(match[2]);
  if (mes < 1 || mes > 12) return null;
  return paraIsoData(new Date(ano, mes, 0));
}

function idadeEm(nascimento: string, referencia: string) {
  const [an, mn, dn] = nascimento.split("-").map(Number);
  const [ar, mr, dr] = referencia.split("-").map(Number);
  let idade = (ar ?? 0) - (an ?? 0);
  if ((mr ?? 0) < (mn ?? 0) || (mr === mn && (dr ?? 0) < (dn ?? 0))) idade -= 1;
  return idade;
}

const ativoEm = (c: Colaborador, data: string) =>
  c.admissao <= data && (!c.desligamento || c.desligamento > data);

/** 12 fins de mês terminando em `referencia` (ISO). */
function ultimos12Meses(referencia: string): string[] {
  const [ano, mes] = referencia.split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) =>
    paraIsoData(new Date(ano ?? 2026, (mes ?? 1) - 11 + i, 0)),
  );
}

const COLUNAS: StTableColumnDef<Colaborador>[] = [
  {
    accessorKey: "nome",
    header: "Colaborador(a)",
    cell: ({ row }) => <PersonCell nome={row.original.nome} detalhe={`Matrícula ${row.original.matricula}`} />,
    meta: { pinned: "start" },
  },
  { accessorKey: "cargo", header: "Cargo" },
  { accessorKey: "departamento", header: "Departamento" },
  { accessorKey: "unidade", header: "Unidade" },
  {
    accessorKey: "admissao",
    header: "Admissão",
    cell: ({ row }) => formatarData(row.original.admissao),
  },
  {
    accessorKey: "contrato",
    header: "Contrato",
    cell: ({ row }) => (
      <StatusBadge tone={TOM_CONTRATO[row.original.contrato]}>{row.original.contrato}</StatusBadge>
    ),
  },
  {
    accessorKey: "salario",
    header: "Salário",
    cell: ({ getValue }) => formatarMoeda(Number(getValue())),
    meta: { numeric: true, align: "right" },
  },
];

export interface RhDashboardProps extends DashboardBaseProps {
  colaboradores?: Colaborador[];
}

/**
 * Dashboard de pessoas: headcount na data de referência, admissões,
 * desligamentos e turnover dos 12 meses anteriores, pirâmide etária,
 * distribuição por departamento/contrato e lista de colaboradores ativos.
 */
export function RhDashboard({ colaboradores = COLABORADORES, theme, ...frame }: RhDashboardProps) {
  const [referencia, setReferencia] = useState(REFERENCIA_PADRAO_RH);
  const [unidades, setUnidades] = useState<string[]>([]);
  const [departamento, setDepartamento] = useState<string | null>(null);
  const [contratos, setContratos] = useState<string[]>([]);

  // Mantém a última referência válida enquanto o usuário digita.
  const [dataRef, setDataRef] = useState(() => fimDoMes(REFERENCIA_PADRAO_RH) ?? "2026-11-30");
  const alterarReferencia = (valor: string) => {
    setReferencia(valor);
    const fim = fimDoMes(valor);
    if (fim) setDataRef(fim);
  };

  const recorte = useMemo(
    () =>
      colaboradores.filter(
        (c) =>
          (unidades.length === 0 || unidades.includes(c.unidade)) &&
          (!departamento || c.departamento === departamento) &&
          (contratos.length === 0 || contratos.includes(c.contrato)),
      ),
    [colaboradores, unidades, departamento, contratos],
  );

  const ativos = useMemo(() => recorte.filter((c) => ativoEm(c, dataRef)), [recorte, dataRef]);
  const meses = useMemo(() => ultimos12Meses(dataRef), [dataRef]);
  const inicioJanela = meses[0] ?? dataRef;

  const admissoes = recorte.filter((c) => c.admissao > inicioJanela && c.admissao <= dataRef).length;
  const desligamentos = recorte.filter(
    (c) => c.desligamento && c.desligamento > inicioJanela && c.desligamento <= dataRef,
  ).length;
  const headcountInicio = recorte.filter((c) => ativoEm(c, inicioJanela)).length;
  const headcountMedio = (headcountInicio + ativos.length) / 2;
  const turnover = headcountMedio ? (((admissoes + desligamentos) / 2) / headcountMedio) * 100 : 0;
  const idadeMedia = ativos.length
    ? ativos.reduce((s, c) => s + idadeEm(c.nascimento, dataRef), 0) / ativos.length
    : 0;

  const piramide = useMemo(() => {
    const contar = (sexo: Colaborador["sexo"]) =>
      FAIXAS_ETARIAS.map(
        (f) =>
          ativos.filter((c) => {
            const idade = idadeEm(c.nascimento, dataRef);
            return c.sexo === sexo && idade >= f.min && idade <= f.max;
          }).length,
      );
    return {
      labels: FAIXAS_ETARIAS.map((f) => f.rotulo),
      left: { name: "Masculino", data: contar("Masculino") },
      right: { name: "Feminino", data: contar("Feminino") },
    };
  }, [ativos, dataRef]);

  const porDepartamento = useMemo(
    () =>
      DEPARTAMENTOS.map((d) => ({
        nome: d.nome,
        total: ativos.filter((c) => c.departamento === d.nome).length,
      }))
        .filter((d) => d.total > 0)
        .sort((a, b) => a.total - b.total),
    [ativos],
  );

  const porContrato = CONTRATOS.map((tipo) => ({
    name: tipo,
    value: ativos.filter((c) => c.contrato === tipo).length,
  })).filter((c) => c.value > 0);

  const evolucao = meses.map((m) => recorte.filter((c) => ativoEm(c, m)).length);

  const filtrosAtivos = contarFiltrosAtivos(
    [referencia, unidades, departamento, contratos],
    [REFERENCIA_PADRAO_RH, [], null, []],
  );

  const totalF = piramide.right.data.reduce((a, b) => a + b, 0);
  const totalM = piramide.left.data.reduce((a, b) => a + b, 0);

  return (
    <DashboardFrame
      {...frame}
      theme={theme}
      title="Painel de pessoas"
      description="Headcount, movimentações e perfil do quadro de colaboradores."
      metadata={`Posição em ${formatarData(dataRef)} · movimentações dos 12 meses anteriores`}
      icon={<UsersRound />}
      filters={
        <>
          <FloatingLabelCalendar
            label="Mês de referência"
            format="MMYYYY"
            value={referencia}
            onChange={alterarReferencia}
            minDate={new Date(2016, 0, 1)}
            maxDate={new Date(2026, 10, 30)}
          />
          <FloatingLabelMultiSelect
            label="Unidades"
            options={UNIDADES_RH}
            value={unidades}
            onChange={(value) => setUnidades(value as string[])}
            showSelectAllButtons
          />
          <FloatingLabelAutocomplete
            label="Departamento"
            options={OPCOES_DEPARTAMENTO}
            value={departamento}
            onChange={(value) => setDepartamento(value ? String(value) : null)}
            clearable
          />
          <FloatingLabelMultiSelect
            label="Tipos de contrato"
            options={CONTRATOS}
            value={contratos}
            onChange={(value) => setContratos(value as string[])}
            maxVisibleBadges={2}
          />
        </>
      }
      onResetFilters={() => {
        alterarReferencia(REFERENCIA_PADRAO_RH);
        setUnidades([]);
        setDepartamento(null);
        setContratos([]);
      }}
      activeFilters={filtrosAtivos}
      status={`${formatarNumero(ativos.length)} colaboradores ativos em ${formatarData(dataRef)}.`}
    >
      <section
        aria-label="Indicadores de pessoas"
        className="grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4"
      >
        <StIndicatorCard
          title="Headcount ativo"
          value={formatarNumero(ativos.length)}
          meta={`${formatarNumero(totalF)} mulheres · ${formatarNumero(totalM)} homens`}
          iconSrc={<Users aria-hidden="true" />}
        />
        <StIndicatorCard
          title="Admissões (12 meses)"
          value={formatarNumero(admissoes)}
          meta={`Desde ${formatarData(inicioJanela)}`}
          iconSrc={<UserPlus aria-hidden="true" />}
          accent="bg-emerald-500/10 text-emerald-600"
          leftBorderColor="border-l-emerald-500"
        />
        <StIndicatorCard
          title="Desligamentos (12 meses)"
          value={formatarNumero(desligamentos)}
          meta={`Turnover de ${formatarPercentual(turnover)}`}
          iconSrc={<UserMinus aria-hidden="true" />}
          accent="bg-rose-500/10 text-rose-600"
          leftBorderColor="border-l-rose-500"
          textModal="Turnover = ((admissões + desligamentos) ÷ 2) ÷ headcount médio da janela de 12 meses."
        />
        <StIndicatorCard
          title="Idade média"
          value={`${formatarDecimal(idadeMedia)} anos`}
          meta="Colaboradores ativos na referência"
          iconSrc={<Cake aria-hidden="true" />}
          accent="bg-amber-500/10 text-amber-600"
          leftBorderColor="border-l-amber-500"
        />
      </section>

      <DashboardGrid>
        <ChartPanel
          title="Pirâmide etária"
          description="Colaboradores ativos por faixa etária e sexo."
          summary={piramide.labels
            .map(
              (rotulo, i) =>
                `${rotulo}: ${piramide.left.data[i]} homens e ${piramide.right.data[i]} mulheres`,
            )
            .join("; ")}
        >
          <StPyramidChart style={{ height: 340 }} data={piramide} theme={theme} />
        </ChartPanel>
        <ChartPanel
          title="Headcount por departamento"
          summary={porDepartamento.map((d) => `${d.nome}: ${d.total}`).join("; ")}
        >
          <StBarChart
            theme={theme}
            style={{ height: 340 }}
            orientation="horizontal"
            colorRange={{ from: "#0f766e", to: "#5eead4" }}
            data={{
              labels: porDepartamento.map((d) => d.nome),
              series: [{ name: "Colaboradores", data: porDepartamento.map((d) => d.total) }],
            }}
          />
        </ChartPanel>
      </DashboardGrid>

      <DashboardGrid cols={3}>
        <ChartPanel
          className="@3xl:col-span-2"
          title="Evolução do headcount"
          description="Quadro ativo no fim de cada mês."
          summary={meses.map((m, i) => `${rotuloMes(m.slice(0, 7))}: ${evolucao[i]}`).join("; ")}
        >
          <StLineChart
            colorMode={theme}
            style={{ height: 280 }}
            theme="teal"
            data={{
              labels: meses.map((m) => rotuloMes(m.slice(0, 7))),
              series: [{ name: "Headcount", values: evolucao }],
            }}
            formatValue={formatarNumero}
            averageLabel="Média"
            averageLine={{ label: { show: true } }}
          />
        </ChartPanel>
        <ChartPanel
          title="Tipos de contrato"
          summary={porContrato.map((c) => `${c.name}: ${c.value}`).join("; ")}
        >
          <StDonutChart
            style={{ height: 280 }}
            data={porContrato}
            name="Tipos de contrato"
            colors={["#0d9488", "#3b82f6", "#f59e0b", "#94a3b8"]}
            totalLabel="Ativos"
            theme={theme}
          />
        </ChartPanel>
      </DashboardGrid>

      <Panel title="Colaboradores ativos" description="Nome fixo à esquerda ao rolar horizontalmente.">
        <StTable
          data={ativos}
          columns={COLUNAS}
          getRowId={(c) => c.id}
          manualSorting={false}
          manualFiltering={false}
          showFilters={false}
          showGlobalFilter
          globalFilterPlaceholder="Buscar por nome, cargo ou unidade"
          showColumnVisibility
          pageSize={10}
          caption="Colaboradores ativos na data de referência"
          emptyMessage="Nenhum colaborador ativo com estes filtros."
        />
      </Panel>
    </DashboardFrame>
  );
}
