import { describe, expect, it } from "vitest";
import { clampMonthToRange } from "@/utils/clampMonth";

describe("clampMonthToRange", () => {
  const min = new Date(2024, 2, 15); // 15/03/2024
  const max = new Date(2024, 9, 20); // 20/10/2024

  it("mantém a data quando está dentro da faixa", () => {
    const date = new Date(2024, 5, 1);
    expect(clampMonthToRange(date, min, max)).toBe(date);
  });

  it("limita ao primeiro dia do mês mínimo", () => {
    expect(clampMonthToRange(new Date(2023, 0, 1), min, max)).toEqual(
      new Date(2024, 2, 1),
    );
  });

  it("limita ao primeiro dia do mês máximo", () => {
    expect(clampMonthToRange(new Date(2025, 0, 1), min, max)).toEqual(
      new Date(2024, 9, 1),
    );
  });

  it("aceita o mesmo mês do mínimo mesmo antes do dia mínimo", () => {
    const date = new Date(2024, 2, 1);
    expect(clampMonthToRange(date, min, max)).toEqual(new Date(2024, 2, 1));
  });

  it("sem limites devolve a própria data", () => {
    const date = new Date(1990, 0, 1);
    expect(clampMonthToRange(date, null, null)).toBe(date);
  });
});
