export type EventCalendarDateInput = Date | string;

function buildLocalDate(year: number, month: number, day: number): Date | null {
  const date = new Date(year, month - 1, day);
  // Rejeita datas que o Date "corrige" sozinho (ex: 31/02 vira 03/03).
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

/**
 * Converte a entrada para a meia-noite local do dia.
 *
 * Texto aceito: "YYYY-MM-DD", "YYYY-MM", ISO com hora (usa só a parte da data
 * escrita no texto) e "DD/MM/YYYY". `new Date("YYYY-MM-DD")` não é usado porque
 * lê a data em UTC e pode cair no dia anterior.
 */
export function parseCalendarDate(
  value: EventCalendarDateInput | null | undefined,
): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  const text = String(value).trim();
  const isoMatch = text.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  if (isoMatch) {
    return buildLocalDate(
      Number(isoMatch[1]),
      Number(isoMatch[2]),
      isoMatch[3] ? Number(isoMatch[3]) : 1,
    );
  }

  const brMatch = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    return buildLocalDate(
      Number(brMatch[3]),
      Number(brMatch[2]),
      Number(brMatch[1]),
    );
  }

  return null;
}

/** Chave "YYYY-MM-DD" do dia, no fuso local. */
export function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function monthIndexOf(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

export type EventCalendarMonthGrid = {
  /** Células vazias antes do dia 1, para alinhar com o dia da semana. */
  leadingBlanks: number;
  /** Todos os dias do mês, em ordem. */
  days: Date[];
};

export function buildMonthGrid(
  year: number,
  month: number,
  weekStartsOn: 0 | 1,
): EventCalendarMonthGrid {
  const first = new Date(year, month, 1);
  const total = new Date(year, month + 1, 0).getDate();
  return {
    leadingBlanks: (first.getDay() - weekStartsOn + 7) % 7,
    days: Array.from(
      { length: total },
      (_, index) => new Date(year, month, index + 1),
    ),
  };
}

/** Limite de dias que um item com `endDate` ocupa (evita laços enormes). */
export const MAX_EVENT_SPAN_DAYS = 366;

/** Quantos dias, contando o primeiro e o último, há entre `start` e `end`. */
export function daySpan(start: Date, end: Date): number {
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((endUtc - startUtc) / 86_400_000) + 1;
}

/** Soma `amount` dias à data (meia-noite local, seguro no horário de verão). */
export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

/**
 * Primeiro e último dia do item. Sem `endDate` (ou com `endDate` inválido ou
 * antes de `date`), o item ocupa um dia só. Retorna `null` para `date` inválido.
 */
export function itemDayRange(item: {
  date: EventCalendarDateInput;
  endDate?: EventCalendarDateInput | null;
}): { start: Date; end: Date } | null {
  const start = parseCalendarDate(item.date);
  if (!start) return null;
  const end = parseCalendarDate(item.endDate);
  if (!end || end.getTime() <= start.getTime()) return { start, end: start };
  const span = Math.min(daySpan(start, end), MAX_EVENT_SPAN_DAYS);
  return { start, end: addDays(start, span - 1) };
}

/**
 * Agrupa os itens pela chave do dia. Mantém a ordem do array e as mesmas
 * referências de objeto. Itens com data inválida são ignorados. Um item com
 * `endDate` aparece em todos os dias do intervalo (até `MAX_EVENT_SPAN_DAYS`).
 */
export function groupItemsByDay<
  TItem extends {
    date: EventCalendarDateInput;
    endDate?: EventCalendarDateInput | null;
  },
>(items: readonly TItem[]): Map<string, TItem[]> {
  const byDay = new Map<string, TItem[]>();
  const push = (key: string, item: TItem) => {
    const list = byDay.get(key);
    if (list) list.push(item);
    else byDay.set(key, [item]);
  };
  for (const item of items) {
    const range = itemDayRange(item);
    if (!range) continue;
    const span = daySpan(range.start, range.end);
    for (let offset = 0; offset < span; offset++) {
      push(toDayKey(addDays(range.start, offset)), item);
    }
  }
  return byDay;
}

/** Junta as células do mês em semanas de 7 (com `null` nas células vazias). */
export function chunkMonthWeeks(
  grid: EventCalendarMonthGrid,
): (Date | null)[][] {
  const cells: (Date | null)[] = [
    ...Array.from({ length: grid.leadingBlanks }, () => null),
    ...grid.days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (Date | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}
