const PT_BR_INT_2 = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
} as const;

/** Arredonda para 2 casas como o `toLocaleString` faria. */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Formato compacto pt-BR para eixos e rótulos: `3,00M`, `43,68mil`,
 * `877,00`. Valores abaixo de mil com 2 decimais. `NaN`/`Infinity` → `"—"`.
 *
 * A escala é escolhida depois do arredondamento, então `999.999` vira
 * `1,00mil` (e não `1.000,00`) e `999_999` vira `1,00M` (e não `1.000,00mil`).
 */
export function formatCompactPtBr(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs >= 1_000_000 || round2(abs / 1_000) >= 1_000) {
    return `${(value / 1_000_000).toLocaleString("pt-BR", PT_BR_INT_2)}M`;
  }
  if (abs >= 1_000 || round2(abs) >= 1_000) {
    return `${(value / 1_000).toLocaleString("pt-BR", PT_BR_INT_2)}mil`;
  }
  // Evita "-0,00" para valores negativos minúsculos.
  const normalized = round2(value) === 0 ? 0 : value;
  return normalized.toLocaleString("pt-BR", PT_BR_INT_2);
}
