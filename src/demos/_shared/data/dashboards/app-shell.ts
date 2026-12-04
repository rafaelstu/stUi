import { criarAleatorio, dataAleatoria } from "./_gerador";

export interface Atividade {
  id: string;
  /** `id` do grupo de navegação (ex.: "comercial"). */
  modulo: string;
  tipo: string;
  usuario: string;
  data: string;
  valor: number;
}

export const MODULOS = [
  { id: "comercial", titulo: "Comercial" },
  { id: "financeiro", titulo: "Financeiro" },
  { id: "logistica", titulo: "Logística" },
  { id: "administracao", titulo: "Administração" },
];
export const TIPOS_ATIVIDADE = ["Pedido", "Pagamento", "Cadastro", "Aprovação"];
const USUARIOS = ["Ana Souza", "Bruno Lima", "Carla Mendes", "Diego Rocha", "Elisa Martins"];

function gerar(): Atividade[] {
  const rng = criarAleatorio(55);
  return Array.from({ length: 160 }, (_, i) => ({
    id: `AT-${2000 + i}`,
    modulo: rng.ponderado(MODULOS, [40, 30, 20, 10]).id,
    tipo: rng.item(TIPOS_ATIVIDADE),
    usuario: rng.item(USUARIOS),
    data: dataAleatoria(rng, "2026-11-01", "2026-11-28"),
    valor: Math.round(rng.decimal(80, 9_000)),
  })).sort((a, b) => (a.data < b.data ? 1 : -1));
}

export const ATIVIDADES: Atividade[] = gerar();
