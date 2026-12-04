import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  buildMonthGrid,
  chunkMonthWeeks,
  daySpan,
  endOfMonth,
  groupItemsByDay,
  itemDayRange,
  MAX_EVENT_SPAN_DAYS,
  monthIndexOf,
  parseCalendarDate,
  startOfMonth,
  toDayKey,
} from "@/utils/eventCalendarMonth";

describe("parseCalendarDate", () => {
  it("lê os formatos aceitos como data local", () => {
    expect(toDayKey(parseCalendarDate("2025-03-09")!)).toBe("2025-03-09");
    expect(toDayKey(parseCalendarDate("2025-03")!)).toBe("2025-03-01");
    expect(toDayKey(parseCalendarDate("2025-03-09T23:30:00Z")!)).toBe("2025-03-09");
    expect(toDayKey(parseCalendarDate("09/03/2025")!)).toBe("2025-03-09");
    expect(toDayKey(parseCalendarDate(new Date(2025, 2, 9, 15, 30))!)).toBe("2025-03-09");
  });

  it("rejeita valores inválidos", () => {
    expect(parseCalendarDate(null)).toBeNull();
    expect(parseCalendarDate(undefined)).toBeNull();
    expect(parseCalendarDate("")).toBeNull();
    expect(parseCalendarDate("2025-02-31")).toBeNull();
    expect(parseCalendarDate("31/02/2025")).toBeNull();
    expect(parseCalendarDate("ontem")).toBeNull();
    expect(parseCalendarDate(new Date("x"))).toBeNull();
  });
});

describe("helpers de mês e dia", () => {
  it("calcula início, fim, soma de meses e índice", () => {
    const date = new Date(2024, 1, 15);
    expect(toDayKey(startOfMonth(date))).toBe("2024-02-01");
    expect(toDayKey(endOfMonth(date))).toBe("2024-02-29");
    expect(toDayKey(addMonths(date, 11))).toBe("2025-01-01");
    expect(monthIndexOf(new Date(2025, 0, 1)) - monthIndexOf(new Date(2024, 11, 1))).toBe(1);
  });

  it("soma dias e conta o intervalo inclusivo", () => {
    expect(toDayKey(addDays(new Date(2024, 1, 28), 2))).toBe("2024-03-01");
    expect(daySpan(new Date(2024, 1, 28), new Date(2024, 2, 1))).toBe(3);
    expect(daySpan(new Date(2024, 0, 1), new Date(2024, 0, 1))).toBe(1);
  });
});

describe("buildMonthGrid / chunkMonthWeeks", () => {
  it("alinha o dia 1 com o início da semana", () => {
    // 1º de junho de 2025 é um domingo.
    expect(buildMonthGrid(2025, 5, 0).leadingBlanks).toBe(0);
    expect(buildMonthGrid(2025, 5, 1).leadingBlanks).toBe(6);
    expect(buildMonthGrid(2025, 5, 1).days).toHaveLength(30);
  });

  it("divide em semanas completas de 7 células", () => {
    const weeks = chunkMonthWeeks(buildMonthGrid(2025, 5, 1));
    expect(weeks).toHaveLength(6);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0].slice(0, 6)).toEqual([null, null, null, null, null, null]);
    expect(weeks[0][6]?.getDate()).toBe(1);
    expect(weeks[5][0]?.getDate()).toBe(30);
    expect(weeks[5].slice(1).every((cell) => cell === null)).toBe(true);
  });
});

describe("itemDayRange / groupItemsByDay", () => {
  it("usa um dia só sem endDate ou com endDate inválido", () => {
    const single = itemDayRange({ date: "2025-03-10" })!;
    expect(toDayKey(single.start)).toBe("2025-03-10");
    expect(single.end).toBe(single.start);
    const before = itemDayRange({ date: "2025-03-10", endDate: "2025-03-01" })!;
    expect(toDayKey(before.end)).toBe("2025-03-10");
    expect(itemDayRange({ date: "inválida" })).toBeNull();
  });

  it("limita intervalos muito longos", () => {
    const range = itemDayRange({ date: "2020-01-01", endDate: "2030-01-01" })!;
    expect(daySpan(range.start, range.end)).toBe(MAX_EVENT_SPAN_DAYS);
  });

  it("agrupa por dia mantendo ordem e referências, incluindo itens de vários dias", () => {
    const a = { id: 1, date: "2025-03-10" };
    const b = { id: 2, date: "2025-03-09", endDate: "2025-03-11" };
    const c = { id: 3, date: "2025-03-10" };
    const bad = { id: 4, date: "x" };
    const byDay = groupItemsByDay([a, b, c, bad]);
    expect(byDay.get("2025-03-09")).toEqual([b]);
    expect(byDay.get("2025-03-10")).toEqual([a, b, c]);
    expect(byDay.get("2025-03-10")?.[1]).toBe(b);
    expect(byDay.get("2025-03-11")).toEqual([b]);
    expect(byDay.size).toBe(3);
  });

  it("atravessa a virada de mês", () => {
    const item = { id: 1, date: "2025-01-30", endDate: "2025-02-02" };
    const byDay = groupItemsByDay([item]);
    expect([...byDay.keys()]).toEqual(["2025-01-30", "2025-01-31", "2025-02-01", "2025-02-02"]);
  });
});
