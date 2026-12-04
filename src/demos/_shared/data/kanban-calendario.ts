import type {
  StEventCalendarItem,
  StEventCalendarLegend,
} from "@/components/st-event-calendar";
import type { StKanbanColumn, StKanbanItem } from "@/components/st-kanban";

/* ------------------------------------------------------------------ */
/* Kanban                                                              */
/* ------------------------------------------------------------------ */

export const KANBAN_COLUNAS: StKanbanColumn[] = [
  { id: "backlog", title: "Backlog", color: "var(--color-muted-foreground)" },
  { id: "fazer", title: "A fazer", color: "var(--color-chart-1)" },
  { id: "andamento", title: "Em andamento", color: "var(--color-chart-2)" },
  { id: "revisao", title: "Em revisão", color: "var(--color-chart-4)" },
  { id: "concluido", title: "Concluído", color: "var(--color-chart-3)" },
];

export const KANBAN_PESSOAS = {
  ana: { name: "Ana Souza" },
  bruno: { name: "Bruno Lima" },
  carla: { name: "Carla Mendes" },
  diego: { name: "Diego Rocha" },
  elisa: { name: "Elisa Martins" },
} as const;

export const KANBAN_CARDS: StKanbanItem[] = [
  { id: 1, columnId: "backlog", title: "Mapear fluxo de devoluções", code: "#1021" },
  { id: 2, columnId: "backlog", title: "Pesquisa com clientes do plano anual", code: "#1022" },
  { id: 3, columnId: "fazer", title: "Ajustar layout da fatura em PDF", code: "#1018" },
  { id: 4, columnId: "fazer", title: "Criar relatório de inadimplência", code: "#1019" },
  { id: 5, columnId: "fazer", title: "Revisar textos do onboarding", code: "#1020" },
  { id: 6, columnId: "andamento", title: "Integração com o gateway Pix", code: "#1012" },
  { id: 7, columnId: "andamento", title: "Corrigir cálculo de frete", code: "#1015" },
  { id: 8, columnId: "revisao", title: "Tela de cadastro de fornecedores", code: "#1009" },
  { id: 9, columnId: "concluido", title: "Migrar banco para a nova região", code: "#1001" },
  { id: 10, columnId: "concluido", title: "Exportar pedidos em CSV", code: "#1004" },
];

/** Cards com responsável, rótulo, selo e subtítulo. */
export const KANBAN_CARDS_COMPLETOS: StKanbanItem[] = [
  {
    id: 101,
    columnId: "fazer",
    title: "Contrato com a transportadora Rápido Sul",
    label: "Jurídico",
    badge: "02/12",
    subtitle: "Aguardando minuta",
    assignee: KANBAN_PESSOAS.ana,
    code: "#0968",
    dotColor: "var(--color-chart-1)",
  },
  {
    id: 102,
    columnId: "fazer",
    title: "Campanha de Black Friday",
    label: "Marketing",
    badge: "29/11",
    assignee: KANBAN_PESSOAS.bruno,
    code: "#0971",
    highlight: true,
    color: "var(--color-destructive)",
  },
  {
    id: 103,
    columnId: "andamento",
    title: "Inventário do centro de distribuição",
    label: "Operações",
    subtitle: "Galpão 3 — Contagem",
    assignee: KANBAN_PESSOAS.carla,
    code: "#0955",
    dotColor: "var(--color-chart-2)",
  },
  {
    id: 104,
    columnId: "andamento",
    title: "Atualizar tabela de preços",
    label: "Comercial",
    badge: "05/12",
    assignee: KANBAN_PESSOAS.diego,
    code: "#0960",
  },
  {
    id: 105,
    columnId: "revisao",
    title: "Relatório trimestral de vendas",
    label: "Financeiro",
    assignee: KANBAN_PESSOAS.elisa,
    code: "#0942",
    color: "var(--color-chart-4)",
  },
  {
    id: 106,
    columnId: "concluido",
    title: "Treinamento da equipe de suporte",
    label: "RH",
    assignee: KANBAN_PESSOAS.ana,
    code: "#0930",
  },
];

export const KANBAN_COLUNAS_SEM_BACKLOG = KANBAN_COLUNAS.slice(1);

/** Colunas de um funil de vendas, para o exemplo de muitas colunas. */
export const KANBAN_FUNIL_COLUNAS: StKanbanColumn[] = [
  "Prospecção",
  "Qualificação",
  "Contato feito",
  "Reunião agendada",
  "Proposta enviada",
  "Negociação",
  "Contrato",
  "Ganho",
  "Perdido",
].map((title, index) => ({
  id: `funil-${index}`,
  title,
  color: `var(--color-chart-${(index % 5) + 1})`,
}));

const EMPRESAS = [
  "Padaria Pão Dourado",
  "Construtora Horizonte",
  "Clínica Vida Plena",
  "Mercado Bom Preço",
  "Escola Saber Mais",
  "Auto Peças Veloz",
  "Hotel Mar Azul",
  "Farmácia Saúde Já",
  "Café Grão Nobre",
  "Ótica Visão Clara",
  "Pet Shop Amigo Fiel",
  "Academia Corpo Ativo",
];

export const KANBAN_FUNIL_CARDS: StKanbanItem[] = EMPRESAS.map((empresa, index) => ({
  id: `lead-${index}`,
  columnId: `funil-${index % KANBAN_FUNIL_COLUNAS.length}`,
  title: empresa,
  subtitle: `R$ ${((index + 2) * 3750).toLocaleString("pt-BR")},00`,
  code: `#L${String(index + 1).padStart(3, "0")}`,
}));

/* ------------------------------------------------------------------ */
/* Calendário de eventos                                               */
/* ------------------------------------------------------------------ */

export const CALENDARIO_LEGENDAS: StEventCalendarLegend[] = [
  { id: "reuniao", label: "Reunião", color: "var(--color-chart-1)" },
  { id: "entrega", label: "Entrega", color: "var(--color-chart-2)" },
  { id: "feriado", label: "Feriado", color: "var(--color-chart-4)" },
  { id: "treinamento", label: "Treinamento", color: "var(--color-chart-3)" },
];

/** "YYYY-MM-DD" do dia `day` do mês de `base` deslocado em `monthOffset`. */
export function diaDoMes(day: number, monthOffset = 0, base = new Date()): string {
  const date = new Date(base.getFullYear(), base.getMonth() + monthOffset, day);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Eventos do mês atual (as datas acompanham o dia em que a demo é aberta). */
export function eventosDoMes(monthOffset = 0): StEventCalendarItem[] {
  const d = (day: number) => diaDoMes(day, monthOffset);
  return [
    { id: `${monthOffset}-1`, date: d(2), title: "Planejamento mensal", legendId: "reuniao" },
    { id: `${monthOffset}-2`, date: d(3), title: "Entrega do lote 14", legendId: "entrega" },
    { id: `${monthOffset}-3`, date: d(5), title: "1:1 com a gestora", legendId: "reuniao" },
    { id: `${monthOffset}-4`, date: d(8), title: "Workshop de vendas", legendId: "treinamento" },
    { id: `${monthOffset}-5`, date: d(10), title: "Reunião com fornecedores", legendId: "reuniao" },
    { id: `${monthOffset}-6`, date: d(10), title: "Entrega para a filial Recife", legendId: "entrega" },
    { id: `${monthOffset}-7`, date: d(10), title: "Revisão de metas", legendId: "reuniao" },
    { id: `${monthOffset}-8`, date: d(10), title: "Treinamento LGPD", legendId: "treinamento" },
    { id: `${monthOffset}-9`, date: d(10), title: "Fechamento da folha", legendId: "entrega" },
    { id: `${monthOffset}-10`, date: d(15), title: "Feriado municipal", legendId: "feriado" },
    { id: `${monthOffset}-11`, date: d(17), title: "Comitê de produto", legendId: "reuniao" },
    { id: `${monthOffset}-12`, date: d(18), title: "Entrega do lote 15", legendId: "entrega" },
    { id: `${monthOffset}-13`, date: d(22), title: "Integração de novos colaboradores", legendId: "treinamento" },
    { id: `${monthOffset}-14`, date: d(24), title: "Retrospectiva da sprint", legendId: "reuniao" },
    { id: `${monthOffset}-15`, date: d(24), title: "Inventário do estoque", legendId: "entrega" },
    { id: `${monthOffset}-16`, date: d(28), title: "Reunião de resultados", legendId: "reuniao" },
  ];
}

/** Eventos de vários dias (usam `endDate`). */
export function eventosMultiDia(monthOffset = 0): StEventCalendarItem[] {
  const d = (day: number) => diaDoMes(day, monthOffset);
  return [
    { id: "md-1", date: d(4), endDate: d(6), title: "Feira do varejo em São Paulo", legendId: "treinamento" },
    { id: "md-2", date: d(11), endDate: d(15), title: "Férias da Carla", legendId: "feriado" },
    { id: "md-3", date: d(12), title: "Entrega do lote 16", legendId: "entrega" },
    { id: "md-4", date: d(20), endDate: d(21), title: "Imersão de liderança", legendId: "reuniao" },
  ];
}
