import { criarAleatorio, somarDias } from "./_gerador";

export type StatusTarefa = "backlog" | "fazer" | "andamento" | "revisao" | "concluido";
export type PrioridadeTarefa = "Alta" | "Média" | "Baixa";

export interface Tarefa {
  id: number;
  codigo: string;
  titulo: string;
  projeto: string;
  responsavel: string;
  status: StatusTarefa;
  prioridade: PrioridadeTarefa;
  inicio: string;
  entrega: string;
  pontos: number;
}

/** "Hoje" fixo, para que os atrasos sejam reprodutíveis. */
export const PROJETOS_HOJE = "2026-11-28";
export const PROJETOS_INICIO = "2026-11-01";
export const PROJETOS_FIM = "2026-12-31";
export const PROJETOS = ["App Mobile", "Portal do Cliente", "Migração Cloud", "Programa de Indicadores"];
export const RESPONSAVEIS = ["Ana Souza", "Bruno Lima", "Carla Mendes", "Diego Rocha", "Elisa Martins"];
export const PRIORIDADES_TAREFA: PrioridadeTarefa[] = ["Alta", "Média", "Baixa"];
export const STATUS_TAREFA: { id: StatusTarefa; titulo: string; cor: string }[] = [
  { id: "backlog", titulo: "Backlog", cor: "var(--color-muted-foreground)" },
  { id: "fazer", titulo: "A fazer", cor: "var(--color-chart-1)" },
  { id: "andamento", titulo: "Em andamento", cor: "var(--color-chart-2)" },
  { id: "revisao", titulo: "Em revisão", cor: "var(--color-chart-4)" },
  { id: "concluido", titulo: "Concluído", cor: "var(--color-chart-3)" },
];

const VERBOS = ["Desenhar", "Implementar", "Revisar", "Testar", "Documentar", "Publicar", "Migrar", "Medir"];
const OBJETOS = ["tela de login", "fluxo de pagamento", "painel de métricas", "API de pedidos", "notificações", "banco de dados", "relatório mensal", "permissões", "tela de perfil", "cache de consultas"];

function gerar(): Tarefa[] {
  const rng = criarAleatorio(909);
  const ids = STATUS_TAREFA.map((s) => s.id);
  return Array.from({ length: 48 }, (_, i) => {
    const inicio = somarDias(PROJETOS_INICIO, rng.inteiro(0, 40));
    return {
      id: i + 1,
      codigo: `#${1100 + i}`,
      titulo: `${rng.item(VERBOS)} ${rng.item(OBJETOS)}`,
      projeto: rng.item(PROJETOS),
      responsavel: rng.item(RESPONSAVEIS),
      status: rng.ponderado(ids, [14, 20, 24, 12, 30]),
      prioridade: rng.ponderado(PRIORIDADES_TAREFA, [25, 50, 25]),
      inicio,
      entrega: somarDias(inicio, rng.inteiro(0, 9)),
      pontos: rng.item([1, 2, 3, 5, 8]),
    };
  });
}

export const TAREFAS: Tarefa[] = gerar();
