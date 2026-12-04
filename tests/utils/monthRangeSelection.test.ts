import { describe, expect, it } from "vitest";
import {
  completePendingMonthRange,
  getPreviousMonthAnchor,
  isSameMonthRange,
  monthIndex,
  orderRange,
} from "@/utils/monthRangeSelection";

const jan = new Date(2024, 0, 1);
const mar = new Date(2024, 2, 10);
const dez = new Date(2024, 11, 1);

describe("monthIndex", () => {
  it("converte ano/mês em índice absoluto", () => {
    expect(monthIndex(new Date(2024, 0, 31))).toBe(2024 * 12);
    expect(monthIndex(new Date(2024, 11, 1))).toBe(2024 * 12 + 11);
  });

  it("retorna null sem data", () => {
    expect(monthIndex(null)).toBeNull();
  });
});

describe("orderRange", () => {
  it("ordena as pontas do intervalo", () => {
    expect(orderRange(dez, jan)).toEqual({ from: jan, to: dez });
    expect(orderRange(jan, dez)).toEqual({ from: jan, to: dez });
  });

  it("considera apenas o mês (ignora o dia)", () => {
    const a = new Date(2024, 2, 31);
    const b = new Date(2024, 2, 1);
    expect(orderRange(a, b)).toEqual({ from: a, to: b });
  });
});

describe("isSameMonthRange", () => {
  it("compara por mês", () => {
    expect(
      isSameMonthRange(
        { from: jan, to: mar },
        { from: new Date(2024, 0, 20), to: new Date(2024, 2, 1) },
      ),
    ).toBe(true);
    expect(isSameMonthRange({ from: jan, to: mar }, { from: jan, to: dez })).toBe(
      false,
    );
    expect(
      isSameMonthRange({ from: null, to: null }, { from: null, to: null }),
    ).toBe(true);
  });
});

describe("getPreviousMonthAnchor", () => {
  it("retorna null para intervalo incompleto", () => {
    expect(getPreviousMonthAnchor({ from: jan, to: null }, null)).toBeNull();
  });

  it("usa o último mês clicado quando o intervalo é o mesmo", () => {
    const range = { from: jan, to: dez };
    expect(
      getPreviousMonthAnchor(range, { range, lastSelectedMonth: jan }),
    ).toBe(jan);
  });

  it("para valores externos usa o fim do intervalo", () => {
    const range = { from: jan, to: dez };
    expect(
      getPreviousMonthAnchor(range, {
        range: { from: jan, to: mar },
        lastSelectedMonth: jan,
      }),
    ).toBe(dez);
    expect(getPreviousMonthAnchor(range, null)).toBe(dez);
  });
});

describe("completePendingMonthRange", () => {
  it("completa um rascunho pendente com a âncora, ordenando", () => {
    expect(completePendingMonthRange({ from: dez, to: null }, jan)).toEqual({
      from: jan,
      to: dez,
    });
  });

  it("retorna null quando não há o que completar", () => {
    expect(completePendingMonthRange({ from: jan, to: dez }, mar)).toBeNull();
    expect(completePendingMonthRange({ from: null, to: null }, mar)).toBeNull();
    expect(completePendingMonthRange({ from: jan, to: null }, null)).toBeNull();
  });
});
