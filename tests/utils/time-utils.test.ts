import { describe, expect, it } from "vitest";
import {
  SEGUNDOS_NO_DIA,
  ceilInGrid,
  createGrid,
  createRange,
  firstValid,
  floorInGrid,
  formatTime,
  fromSeconds,
  hasEnabledBetween,
  isHourEnabled,
  isMinuteEnabled,
  isSecondEnabled,
  nearestValid,
  parseTimeText,
  parseTimeValue,
  sameTime,
  stepValues,
  toSeconds,
} from "@/components/inputs/time-utils";

const t = (hora: number, minuto = 0, segundo = 0) => ({ hora, minuto, segundo });

describe("conversões", () => {
  it("toSeconds/fromSeconds são inversas", () => {
    expect(toSeconds(t(14, 30, 15))).toBe(14 * 3600 + 30 * 60 + 15);
    expect(fromSeconds(14 * 3600 + 30 * 60 + 15)).toEqual(t(14, 30, 15));
  });

  it("fromSeconds limita ao dia", () => {
    expect(fromSeconds(-10)).toEqual(t(0));
    expect(fromSeconds(SEGUNDOS_NO_DIA + 100)).toEqual(t(23, 59, 59));
  });

  it("sameTime compara horários e nulos", () => {
    expect(sameTime(t(1, 2, 3), t(1, 2, 3))).toBe(true);
    expect(sameTime(t(1, 2, 3), t(1, 2, 4))).toBe(false);
    expect(sameTime(null, null)).toBe(true);
    expect(sameTime(null, t(0))).toBe(false);
  });

  it("formatTime com e sem segundos", () => {
    expect(formatTime(t(9, 5, 7), false)).toBe("09:05");
    expect(formatTime(t(9, 5, 7), true)).toBe("09:05:07");
    expect(formatTime(null, true)).toBe("");
  });
});

describe("parseTimeText", () => {
  it.each([
    ["14:30", t(14, 30)],
    ["14:30:15", t(14, 30, 15)],
    ["9:05", t(9, 5)],
    ["14h30", t(14, 30)],
    ["14h30m15s", t(14, 30, 15)],
    ["9", t(9)],
    ["930", t(9, 30)],
    ["1430", t(14, 30)],
    ["93015", t(9, 30, 15)],
    ["143015", t(14, 30, 15)],
    [" 08 : 00 ", t(8)],
  ])("lê %j", (texto, esperado) => {
    expect(parseTimeText(texto)).toEqual(esperado);
  });

  it.each(["", "   ", "24:00", "12:60", "abc", "1234567", "12:30:99"])(
    "rejeita %j",
    (texto) => {
      expect(parseTimeText(texto)).toBeNull();
    },
  );

  it("aceita nulo/undefined", () => {
    expect(parseTimeText(null)).toBeNull();
    expect(parseTimeText(undefined)).toBeNull();
  });
});

describe("parseTimeValue", () => {
  it("lê Date, string e nulo", () => {
    expect(parseTimeValue(new Date(2024, 0, 1, 7, 8, 9))).toEqual(t(7, 8, 9));
    expect(parseTimeValue("07:08")).toEqual(t(7, 8));
    expect(parseTimeValue(null)).toBeNull();
    expect(parseTimeValue(new Date("inválida"))).toBeNull();
  });
});

describe("grade e faixa", () => {
  it("stepValues gera passos e trata passo inválido como 1", () => {
    expect(stepValues(15, 60)).toEqual([0, 15, 30, 45]);
    expect(stepValues(0, 5)).toEqual([0, 1, 2, 3, 4]);
    expect(stepValues(Number.NaN, 3)).toEqual([0, 1, 2]);
    expect(stepValues(100, 3)).toEqual([0, 1, 2]);
  });

  it("createGrid sem segundos usa só o segundo 0", () => {
    expect(createGrid(30, 10, false)).toEqual({ minutos: [0, 30], segundos: [0] });
    expect(createGrid(30, 20, true).segundos).toEqual([0, 20, 40]);
  });

  it("createRange troca min/max invertidos e usa o dia inteiro por padrão", () => {
    expect(createRange(undefined, undefined)).toEqual({
      min: 0,
      max: SEGUNDOS_NO_DIA - 1,
    });
    expect(createRange("18:00", "08:00")).toEqual({
      min: 8 * 3600,
      max: 18 * 3600,
    });
  });

  it("ceilInGrid/floorInGrid encontram o vizinho na grade", () => {
    const grid = createGrid(15, undefined, false);
    expect(ceilInGrid(grid, toSeconds(t(10, 7)))).toBe(toSeconds(t(10, 15)));
    expect(floorInGrid(grid, toSeconds(t(10, 7)))).toBe(toSeconds(t(10, 0)));
    expect(ceilInGrid(grid, toSeconds(t(23, 50)))).toBeNull();
    expect(floorInGrid(grid, -1)).toBeNull();
  });

  it("habilitação por hora/minuto/segundo respeita a faixa", () => {
    const grid = createGrid(30, undefined, false);
    const range = createRange("08:00", "12:00");
    expect(isHourEnabled(grid, range, 7)).toBe(false);
    expect(isHourEnabled(grid, range, 8)).toBe(true);
    expect(isHourEnabled(grid, range, 12)).toBe(true);
    expect(isMinuteEnabled(grid, range, 12, 30)).toBe(false);
    expect(isSecondEnabled(range, 12, 0, 1)).toBe(false);
    expect(hasEnabledBetween(grid, range, 0, 3600)).toBe(false);
  });
});

describe("nearestValid / firstValid", () => {
  const grid = createGrid(15, undefined, false);
  const range = createRange("08:00", "18:00");

  it("arredonda para o passo mais próximo", () => {
    expect(nearestValid(grid, range, t(10, 7))).toEqual(t(10, 0));
    expect(nearestValid(grid, range, t(10, 8))).toEqual(t(10, 15));
  });

  it("empate fica com o maior", () => {
    const grid30 = createGrid(30, undefined, false);
    expect(nearestValid(grid30, range, t(10, 15))).toEqual(t(10, 30));
  });

  it("traz horários de fora para dentro da faixa", () => {
    expect(nearestValid(grid, range, t(6))).toEqual(t(8));
    expect(nearestValid(grid, range, t(22))).toEqual(t(18));
  });

  it("retorna null quando a faixa não tem horário da grade", () => {
    const estreita = createRange("10:01", "10:14");
    expect(nearestValid(grid, estreita, t(10, 5))).toBeNull();
    expect(firstValid(grid, estreita)).toBeNull();
  });

  it("firstValid devolve o primeiro horário permitido", () => {
    expect(firstValid(grid, createRange("08:05", "09:00"))).toEqual(t(8, 15));
  });
});
