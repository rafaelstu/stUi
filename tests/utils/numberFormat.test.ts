import { describe, expect, it } from "vitest";
import { formatCompactPtBr } from "@/utils/numberFormat";

describe("formatCompactPtBr", () => {
  it.each([
    [877, "877,00"],
    [0, "0,00"],
    [43_680, "43,68mil"],
    [3_000_000, "3,00M"],
    [-1_500_000, "-1,50M"],
    [-2_500, "-2,50mil"],
  ])("%d -> %s", (valor, esperado) => {
    expect(formatCompactPtBr(valor)).toBe(esperado);
  });

  it("escolhe a escala depois de arredondar", () => {
    expect(formatCompactPtBr(999.999)).toBe("1,00mil");
    expect(formatCompactPtBr(999_999)).toBe("1,00M");
  });

  it("não produz -0,00", () => {
    expect(formatCompactPtBr(-0.001)).toBe("0,00");
  });

  it("valores não finitos viram traço", () => {
    expect(formatCompactPtBr(Number.NaN)).toBe("—");
    expect(formatCompactPtBr(Infinity)).toBe("—");
  });
});
