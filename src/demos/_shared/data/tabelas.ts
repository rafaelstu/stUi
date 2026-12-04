/**
 * Dados de exemplo (pt-BR) para as demos e stories de tabelas.
 * Geração determinística (sem Math.random) para que os snapshots e o
 * teste de fumaça sejam estáveis.
 */

export type StatusPedido = "pago" | "pendente" | "enviado" | "cancelado";

export type Pedido = {
  id: string;
  numero: number;
  cliente: string;
  email: string;
  cidade: string;
  uf: string;
  status: StatusPedido;
  itens: number;
  valor: number;
  /** Data ISO (yyyy-mm-dd). */
  data: string;
  vendedor: string;
};

export type Funcionario = {
  id: string;
  nome: string;
  cargo: string;
  departamento: string;
  salario: number;
  admissao: string;
  ativo: boolean;
};

export type Tarefa = {
  id: string;
  titulo: string;
  responsavel: string;
  prioridade: "alta" | "média" | "baixa";
  prazo: string;
};

const NOMES = [
  "Ana Souza",
  "Bruno Lima",
  "Carla Mendes",
  "Diego Ferreira",
  "Eduarda Rocha",
  "Felipe Araújo",
  "Gabriela Costa",
  "Henrique Alves",
  "Isabela Martins",
  "João Pereira",
  "Larissa Gomes",
  "Marcos Ribeiro",
  "Natália Barbosa",
  "Otávio Carvalho",
  "Paula Nascimento",
  "Rafael Teixeira",
  "Sofia Moreira",
  "Thiago Correia",
  "Úrsula Dias",
  "Vinícius Cardoso",
];

const CIDADES: Array<[string, string]> = [
  ["São Paulo", "SP"],
  ["Rio de Janeiro", "RJ"],
  ["Belo Horizonte", "MG"],
  ["Curitiba", "PR"],
  ["Porto Alegre", "RS"],
  ["Salvador", "BA"],
  ["Recife", "PE"],
  ["Fortaleza", "CE"],
  ["Goiânia", "GO"],
  ["Florianópolis", "SC"],
  ["Manaus", "AM"],
  ["Belém", "PA"],
];

const VENDEDORES = ["Marina", "Caio", "Letícia", "Rodrigo", "Beatriz"];
const STATUS: StatusPedido[] = ["pago", "pendente", "enviado", "cancelado"];

const CARGOS: Array<[string, string]> = [
  ["Analista de Dados", "Tecnologia"],
  ["Desenvolvedora Front-end", "Tecnologia"],
  ["Gerente de Produto", "Produto"],
  ["Designer UX", "Produto"],
  ["Analista Financeiro", "Financeiro"],
  ["Contadora", "Financeiro"],
  ["Executivo de Vendas", "Comercial"],
  ["Coordenadora de RH", "Pessoas"],
];

/** Gerador pseudoaleatório determinístico (mulberry32). */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(random: () => number, list: readonly T[]): T =>
  list[Math.floor(random() * list.length)];

const toEmail = (nome: string) =>
  `${nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, ".")}@exemplo.com.br`;

const isoDate = (base: Date, offsetDays: number) => {
  const date = new Date(base.getTime() + offsetDays * 86_400_000);
  return date.toISOString().slice(0, 10);
};

const BASE_DATE = new Date(Date.UTC(2026, 0, 2));

/** Gera `count` pedidos estáveis para a mesma `seed`. */
export function gerarPedidos(count: number, seed = 42): Pedido[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const cliente = pick(random, NOMES);
    const [cidade, uf] = pick(random, CIDADES);
    const itens = 1 + Math.floor(random() * 12);
    return {
      id: `PED-${String(index + 1).padStart(5, "0")}`,
      numero: 1000 + index,
      cliente,
      email: toEmail(cliente),
      cidade,
      uf,
      status: pick(random, STATUS),
      itens,
      valor: Math.round((itens * (35 + random() * 420)) * 100) / 100,
      data: isoDate(BASE_DATE, Math.floor(random() * 300)),
      vendedor: pick(random, VENDEDORES),
    };
  });
}

export function gerarFuncionarios(count: number, seed = 7): Funcionario[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const [cargo, departamento] = pick(random, CARGOS);
    return {
      id: `FUN-${index + 1}`,
      nome: NOMES[index % NOMES.length],
      cargo,
      departamento,
      salario: Math.round(3500 + random() * 18_000),
      admissao: isoDate(new Date(Date.UTC(2016, 0, 1)), Math.floor(random() * 3500)),
      ativo: random() > 0.15,
    };
  });
}

export const PEDIDOS: Pedido[] = gerarPedidos(60);
export const PEDIDOS_CURTOS: Pedido[] = PEDIDOS.slice(0, 8);
export const FUNCIONARIOS: Funcionario[] = gerarFuncionarios(20);

export const TAREFAS: Tarefa[] = [
  { id: "t1", titulo: "Revisar contrato do fornecedor", responsavel: "Ana Souza", prioridade: "alta", prazo: "2026-03-02" },
  { id: "t2", titulo: "Atualizar planilha de custos", responsavel: "Bruno Lima", prioridade: "média", prazo: "2026-03-05" },
  { id: "t3", titulo: "Preparar apresentação trimestral", responsavel: "Carla Mendes", prioridade: "alta", prazo: "2026-03-08" },
  { id: "t4", titulo: "Responder pesquisa de clima", responsavel: "Diego Ferreira", prioridade: "baixa", prazo: "2026-03-10" },
  { id: "t5", titulo: "Agendar manutenção dos servidores", responsavel: "Eduarda Rocha", prioridade: "média", prazo: "2026-03-12" },
  { id: "t6", titulo: "Enviar notas fiscais de fevereiro", responsavel: "Felipe Araújo", prioridade: "alta", prazo: "2026-03-15" },
];

export const STATUS_LABEL: Record<StatusPedido, string> = {
  pago: "Pago",
  pendente: "Pendente",
  enviado: "Enviado",
  cancelado: "Cancelado",
};

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const dateFormat = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

export const formatarMoeda = (value: number) => currency.format(value);
export const formatarData = (iso: string) =>
  dateFormat.format(new Date(`${iso}T00:00:00Z`));

/** Simula uma chamada de API com atraso. */
export const esperar = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
