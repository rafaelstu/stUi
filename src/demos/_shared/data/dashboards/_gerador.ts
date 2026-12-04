/**
 * Utilitários determinísticos para gerar dados de exemplo dos dashboards.
 * Usam um PRNG com semente fixa: os dados são sempre os mesmos entre
 * renders, testes e o Storybook (sem `Math.random`).
 */

/** PRNG mulberry32: rápido e reprodutível. */
export function criarAleatorio(semente: number) {
  let estado = semente >>> 0;
  const proximo = () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    /** Número em [0, 1). */
    proximo,
    /** Inteiro em [min, max]. */
    inteiro(min: number, max: number) {
      return Math.floor(proximo() * (max - min + 1)) + min;
    },
    /** Decimal em [min, max). */
    decimal(min: number, max: number) {
      return proximo() * (max - min) + min;
    },
    /** Item aleatório de uma lista. */
    item<T>(lista: readonly T[]): T {
      return lista[Math.floor(proximo() * lista.length)] as T;
    },
    /** Item escolhido por pesos (mesmo tamanho da lista). */
    ponderado<T>(lista: readonly T[], pesos: readonly number[]): T {
      const total = pesos.reduce((a, b) => a + b, 0);
      let alvo = proximo() * total;
      for (let i = 0; i < lista.length; i += 1) {
        alvo -= pesos[i] ?? 0;
        if (alvo <= 0) return lista[i] as T;
      }
      return lista[lista.length - 1] as T;
    },
    /** Verdadeiro com probabilidade `p`. */
    chance(p: number) {
      return proximo() < p;
    },
  };
}

export type Aleatorio = ReturnType<typeof criarAleatorio>;

const pad2 = (n: number) => String(n).padStart(2, "0");

/** `Date` → "YYYY-MM-DD" (data local). */
export function paraIsoData(data: Date): string {
  return `${data.getFullYear()}-${pad2(data.getMonth() + 1)}-${pad2(data.getDate())}`;
}

/** "YYYY-MM-DD" → `Date` local (meia-noite). */
export function deIsoData(iso: string): Date {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return new Date(ano ?? 1970, (mes ?? 1) - 1, dia ?? 1);
}

/** "YYYY-MM-DD" ou "YYYY-MM" → "YYYY-MM". */
export function chaveMes(iso: string): string {
  return iso.slice(0, 7);
}

/** Lista de chaves "YYYY-MM" de `inicio` até `fim` (inclusive). */
export function mesesEntre(inicio: string, fim: string): string[] {
  const [anoI, mesI] = inicio.split("-").map(Number);
  const [anoF, mesF] = fim.split("-").map(Number);
  const meses: string[] = [];
  let ano = anoI ?? 0;
  let mes = mesI ?? 1;
  while (ano < (anoF ?? 0) || (ano === anoF && mes <= (mesF ?? 0))) {
    meses.push(`${ano}-${pad2(mes)}`);
    mes += 1;
    if (mes > 12) {
      mes = 1;
      ano += 1;
    }
  }
  return meses;
}

const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2026-03" → "mar/26". */
export function rotuloMes(chave: string): string {
  const [ano, mes] = chave.split("-").map(Number);
  return `${MESES_CURTOS[(mes ?? 1) - 1]}/${String(ano).slice(2)}`;
}

/** Data aleatória (ISO) entre duas datas ISO, inclusive. */
export function dataAleatoria(rng: Aleatorio, inicio: string, fim: string): string {
  const a = deIsoData(inicio).getTime();
  const b = deIsoData(fim).getTime();
  const dias = Math.round((b - a) / 86_400_000);
  const d = new Date(a);
  d.setDate(d.getDate() + rng.inteiro(0, dias));
  return paraIsoData(d);
}

/** Soma `dias` a uma data ISO. */
export function somarDias(iso: string, dias: number): string {
  const d = deIsoData(iso);
  d.setDate(d.getDate() + dias);
  return paraIsoData(d);
}

/** Diferença em dias inteiros (`b - a`). */
export function diferencaDias(a: string, b: string): number {
  return Math.round((deIsoData(b).getTime() - deIsoData(a).getTime()) / 86_400_000);
}

/** Soma de uma lista a partir de um seletor. */
export function somar<T>(lista: readonly T[], seletor: (item: T) => number): number {
  let total = 0;
  for (const item of lista) total += seletor(item);
  return total;
}

/** Agrupa uma lista por chave mantendo a ordem de aparição. */
export function agrupar<T, K extends string | number>(
  lista: readonly T[],
  chave: (item: T) => K,
): Map<K, T[]> {
  const mapa = new Map<K, T[]>();
  for (const item of lista) {
    const k = chave(item);
    const grupo = mapa.get(k);
    if (grupo) grupo.push(item);
    else mapa.set(k, [item]);
  }
  return mapa;
}

/** Variação percentual de `anterior` para `atual` (`null` se anterior = 0). */
export function variacao(atual: number, anterior: number): number | null {
  if (!anterior) return null;
  return ((atual - anterior) / anterior) * 100;
}
