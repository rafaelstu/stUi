/** Horário do dia em 24h. `hora` vai de 0 a 23. */
export type TimeValue = { hora: number; minuto: number; segundo: number };

/** Grade de valores permitidos por passo (`minuteStep`, `secondStep`). */
export type TimeGrid = { minutos: number[]; segundos: number[] };

/** Faixa permitida em segundos do dia (inclusiva). */
export type TimeRange = { min: number; max: number };

export const SEGUNDOS_NO_DIA = 24 * 3600;

const pad = (valor: number) => String(valor).padStart(2, "0");

export function toSeconds(time: TimeValue): number {
  return time.hora * 3600 + time.minuto * 60 + time.segundo;
}

export function fromSeconds(total: number): TimeValue {
  const t = Math.min(SEGUNDOS_NO_DIA - 1, Math.max(0, Math.round(total)));
  return {
    hora: Math.floor(t / 3600),
    minuto: Math.floor(t / 60) % 60,
    segundo: t % 60,
  };
}

export function sameTime(a: TimeValue | null, b: TimeValue | null): boolean {
  if (!a || !b) return a === b;
  return toSeconds(a) === toSeconds(b);
}

export function formatTime(time: TimeValue | null, showSeconds: boolean): string {
  if (!time) return "";
  const base = `${pad(time.hora)}:${pad(time.minuto)}`;
  return showSeconds ? `${base}:${pad(time.segundo)}` : base;
}

function montar(hora: number, minuto: number, segundo: number): TimeValue | null {
  if (
    !Number.isInteger(hora) ||
    !Number.isInteger(minuto) ||
    !Number.isInteger(segundo) ||
    hora < 0 ||
    hora > 23 ||
    minuto < 0 ||
    minuto > 59 ||
    segundo < 0 ||
    segundo > 59
  ) {
    return null;
  }
  return { hora, minuto, segundo };
}

/**
 * Lê um horário digitado. Aceita "HH:mm", "HH:mm:ss", "H:mm", "14h30",
 * "14h30m15s" e só dígitos ("9" → 09:00, "930" → 09:30, "1430" → 14:30,
 * "143015" → 14:30:15). Retorna `null` quando o texto não é um horário válido.
 */
export function parseTimeText(text: string | null | undefined): TimeValue | null {
  if (text == null) return null;
  const limpo = String(text).trim().toLowerCase().replace(/\s+/g, "");
  if (!limpo) return null;

  if (/^\d+$/.test(limpo)) {
    const d = limpo;
    if (d.length <= 2) return montar(Number(d), 0, 0);
    if (d.length === 3) return montar(Number(d[0]), Number(d.slice(1)), 0);
    if (d.length === 4) return montar(Number(d.slice(0, 2)), Number(d.slice(2)), 0);
    if (d.length === 5)
      return montar(Number(d[0]), Number(d.slice(1, 3)), Number(d.slice(3)));
    if (d.length === 6)
      return montar(
        Number(d.slice(0, 2)),
        Number(d.slice(2, 4)),
        Number(d.slice(4)),
      );
    return null;
  }

  const match = limpo.match(
    /^(\d{1,2})(?:[:h.](\d{1,2})?(?:(?:[:m.])(\d{1,2})?s?)?)?$/,
  );
  if (!match) return null;
  const [, h, m, s] = match;
  return montar(Number(h), m ? Number(m) : 0, s ? Number(s) : 0);
}

/** Lê o `value` do componente: string, `Date` ou nulo. */
export function parseTimeValue(
  value: string | Date | null | undefined,
): TimeValue | null {
  if (value == null) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return {
      hora: value.getHours(),
      minuto: value.getMinutes(),
      segundo: value.getSeconds(),
    };
  }
  return parseTimeText(value);
}

/** Valores de 0 até `limite - 1` de `passo` em `passo`. Passo inválido vira 1. */
export function stepValues(passo: number | undefined, limite: number): number[] {
  const p =
    passo && Number.isFinite(passo) && passo >= 1 && passo < limite
      ? Math.floor(passo)
      : 1;
  const valores: number[] = [];
  for (let v = 0; v < limite; v += p) valores.push(v);
  return valores;
}

export function createGrid(
  minuteStep: number | undefined,
  secondStep: number | undefined,
  showSeconds: boolean,
): TimeGrid {
  return {
    minutos: stepValues(minuteStep, 60),
    segundos: showSeconds ? stepValues(secondStep, 60) : [0],
  };
}

/** Cria a faixa a partir de `minTime`/`maxTime`. Se min > max, os dois trocam. */
export function createRange(
  minTime: string | null | undefined,
  maxTime: string | null | undefined,
): TimeRange {
  const min = parseTimeText(minTime ?? null);
  const max = parseTimeText(maxTime ?? null);
  let a = min ? toSeconds(min) : 0;
  let b = max ? toSeconds(max) : SEGUNDOS_NO_DIA - 1;
  if (a > b) [a, b] = [b, a];
  return { min: a, max: b };
}

/** Menor horário da grade que é >= `t`, ou `null`. */
export function ceilInGrid(grid: TimeGrid, t: number): number | null {
  if (t < 0) t = 0;
  for (let hora = Math.floor(t / 3600); hora < 24; hora++) {
    const inicioHora = hora * 3600;
    const offset = Math.max(0, t - inicioHora);
    for (const minuto of grid.minutos) {
      const base = minuto * 60;
      const ultimo = base + grid.segundos[grid.segundos.length - 1];
      if (ultimo < offset) continue;
      for (const segundo of grid.segundos) {
        if (base + segundo >= offset) return inicioHora + base + segundo;
      }
    }
  }
  return null;
}

/** Maior horário da grade que é <= `t`, ou `null`. */
export function floorInGrid(grid: TimeGrid, t: number): number | null {
  if (t < 0) return null;
  if (t > SEGUNDOS_NO_DIA - 1) t = SEGUNDOS_NO_DIA - 1;
  for (let hora = Math.floor(t / 3600); hora >= 0; hora--) {
    const inicioHora = hora * 3600;
    const offset = Math.min(3599, t - inicioHora);
    for (let i = grid.minutos.length - 1; i >= 0; i--) {
      const base = grid.minutos[i] * 60;
      if (base + grid.segundos[0] > offset) continue;
      for (let j = grid.segundos.length - 1; j >= 0; j--) {
        if (base + grid.segundos[j] <= offset)
          return inicioHora + base + grid.segundos[j];
      }
    }
  }
  return null;
}

/** Existe algum horário da grade dentro de [de, ate] e da faixa? */
export function hasEnabledBetween(
  grid: TimeGrid,
  range: TimeRange,
  de: number,
  ate: number,
): boolean {
  const inicio = Math.max(de, range.min);
  const fim = Math.min(ate, range.max);
  if (inicio > fim) return false;
  const c = ceilInGrid(grid, inicio);
  return c !== null && c <= fim;
}

export function isHourEnabled(grid: TimeGrid, range: TimeRange, hora: number) {
  return hasEnabledBetween(grid, range, hora * 3600, hora * 3600 + 3599);
}

export function isMinuteEnabled(
  grid: TimeGrid,
  range: TimeRange,
  hora: number,
  minuto: number,
) {
  const base = hora * 3600 + minuto * 60;
  return hasEnabledBetween(grid, range, base, base + 59);
}

export function isSecondEnabled(
  range: TimeRange,
  hora: number,
  minuto: number,
  segundo: number,
) {
  const t = hora * 3600 + minuto * 60 + segundo;
  return t >= range.min && t <= range.max;
}

/**
 * Horário válido mais próximo de `time`: dentro da grade e da faixa.
 * Em empate, fica com o maior. Retorna `null` se a faixa não tiver nenhum
 * horário da grade.
 */
export function nearestValid(
  grid: TimeGrid,
  range: TimeRange,
  time: TimeValue,
): TimeValue | null {
  const t = Math.min(range.max, Math.max(range.min, toSeconds(time)));
  const acima = ceilInGrid(grid, t);
  const abaixo = floorInGrid(grid, t);
  const cAcima = acima !== null && acima <= range.max ? acima : null;
  const cAbaixo = abaixo !== null && abaixo >= range.min ? abaixo : null;
  if (cAcima === null && cAbaixo === null) return null;
  if (cAcima === null) return fromSeconds(cAbaixo!);
  if (cAbaixo === null) return fromSeconds(cAcima);
  return fromSeconds(t - cAbaixo < cAcima - t ? cAbaixo : cAcima);
}

/** Primeiro horário válido da faixa (usado quando não há valor). */
export function firstValid(grid: TimeGrid, range: TimeRange): TimeValue | null {
  const c = ceilInGrid(grid, range.min);
  return c !== null && c <= range.max ? fromSeconds(c) : null;
}
