import { criarAleatorio, dataAleatoria } from "./_gerador";

export type Convenio = "SUS" | "Particular" | "Plano de saúde";
export type Prioridade = "Emergência" | "Urgência" | "Pouco urgente" | "Não urgente";

export interface Atendimento {
  id: string;
  data: string;
  unidade: string;
  especialidade: string;
  convenio: Convenio;
  prioridade: Prioridade;
  /** Espera até o primeiro atendimento, em minutos. */
  espera: number;
  /** Nota de satisfação de 1 a 5 (0 = não respondeu). */
  nota: number;
  internado: boolean;
}

export const SAUDE_INICIO = "2026-06-01";
export const SAUDE_FIM = "2026-11-30";
export const UNIDADES_SAUDE = ["Hospital Central", "Clínica Norte", "UPA Leste", "Ambulatório Sul"];
export const ESPECIALIDADES = ["Clínica geral", "Pediatria", "Cardiologia", "Ortopedia", "Ginecologia", "Neurologia"];
export const CONVENIOS: Convenio[] = ["SUS", "Particular", "Plano de saúde"];
export const PRIORIDADES: Prioridade[] = ["Emergência", "Urgência", "Pouco urgente", "Não urgente"];
/** Leitos por unidade (para a taxa de ocupação). */
export const LEITOS: Record<string, number> = {
  "Hospital Central": 60,
  "Clínica Norte": 20,
  "UPA Leste": 12,
  "Ambulatório Sul": 8,
};

function gerar(): Atendimento[] {
  const rng = criarAleatorio(2026);
  const lista: Atendimento[] = [];
  for (let i = 0; i < 720; i += 1) {
    const prioridade = rng.ponderado(PRIORIDADES, [6, 22, 40, 32]);
    const base = { Emergência: 4, Urgência: 18, "Pouco urgente": 40, "Não urgente": 65 }[prioridade];
    lista.push({
      id: `ATD-${String(50_000 + i)}`,
      data: dataAleatoria(rng, SAUDE_INICIO, SAUDE_FIM),
      unidade: rng.ponderado(UNIDADES_SAUDE, [45, 20, 25, 10]),
      especialidade: rng.item(ESPECIALIDADES),
      convenio: rng.ponderado(CONVENIOS, [48, 14, 38]),
      prioridade,
      espera: Math.round(base * rng.decimal(0.5, 1.7)),
      nota: rng.chance(0.65) ? rng.ponderado([1, 2, 3, 4, 5], [4, 6, 15, 35, 40]) : 0,
      internado: rng.chance(prioridade === "Emergência" ? 0.6 : prioridade === "Urgência" ? 0.25 : 0.04),
    });
  }
  return lista.sort((a, b) => (a.data < b.data ? 1 : -1));
}

export const ATENDIMENTOS: Atendimento[] = gerar();
