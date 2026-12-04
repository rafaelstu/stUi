import { criarAleatorio, dataAleatoria, somarDias } from "./_gerador";

export type StatusEntrega = "Entregue no prazo" | "Entregue com atraso" | "Em rota" | "Ocorrência";

export interface Entrega {
  id: string;
  data: string;
  centro: string;
  transportadora: string;
  cidade: string;
  status: StatusEntrega;
  /** Dias entre a saída e a entrega (ou até hoje, se em rota). */
  duracao: number;
  prazo: number;
  custo: number;
}

export const OPERACOES_INICIO = "2026-09-01";
export const OPERACOES_FIM = "2026-11-30";
export const CENTROS = ["CD Campinas", "CD Recife", "CD Curitiba", "CD Goiânia", "CD Manaus"];
export const TRANSPORTADORAS = ["Rápido Sul", "TransNordeste", "Via Brasil Log", "Expresso Cerrado", "Rota Amazônia"];
export const STATUS_ENTREGA: StatusEntrega[] = ["Entregue no prazo", "Entregue com atraso", "Em rota", "Ocorrência"];
const CIDADES = ["São Paulo", "Campinas", "Recife", "Salvador", "Curitiba", "Goiânia", "Manaus", "Belo Horizonte", "Fortaleza", "Porto Alegre"];

function gerar(): Entrega[] {
  const rng = criarAleatorio(4242);
  const lista: Entrega[] = [];
  for (let i = 0; i < 640; i += 1) {
    const data = dataAleatoria(rng, OPERACOES_INICIO, OPERACOES_FIM);
    const centro = rng.item(CENTROS);
    const prazo = rng.inteiro(2, 8);
    const emRota = data > somarDias(OPERACOES_FIM, -6) && rng.chance(0.7);
    const status: StatusEntrega = emRota
      ? "Em rota"
      : rng.ponderado(["Entregue no prazo", "Entregue com atraso", "Ocorrência"] as const, [78, 17, 5]);
    const duracao = status === "Entregue com atraso" ? prazo + rng.inteiro(1, 4) : Math.max(1, prazo - rng.inteiro(0, 2));
    lista.push({
      id: `ENT-${String(10_000 + i)}`,
      data,
      centro,
      transportadora: rng.item(TRANSPORTADORAS),
      cidade: rng.item(CIDADES),
      status,
      duracao,
      prazo,
      custo: Math.round(rng.decimal(28, 190) * 100) / 100,
    });
  }
  return lista.sort((a, b) => (a.data < b.data ? 1 : -1));
}

export const ENTREGAS: Entrega[] = gerar();
