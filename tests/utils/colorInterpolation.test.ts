import { describe, expect, it } from "vitest";
import { buildBarPalette, interpolateBarColor, parseCssColor } from "@/utils/colorInterpolation";

describe("parseCssColor", () => {
  it("lê hex curto e longo", () => {
    expect(parseCssColor("#fff")).toEqual([255, 255, 255]);
    expect(parseCssColor("#0a141e")).toEqual([10, 20, 30]);
    expect(parseCssColor("#0A141E")).toEqual([10, 20, 30]);
  });
  it("lê rgb, rgba e porcentagens, limitando a 0-255", () => {
    expect(parseCssColor("rgb(10, 20, 30)")).toEqual([10, 20, 30]);
    expect(parseCssColor("RGBA(10,20,300,0.5)")).toEqual([10, 20, 255]);
    expect(parseCssColor("rgb(100%, 0%, 50%)")).toEqual([255, 0, 128]);
  });
  it("retorna null para formatos inválidos", () => {
    expect(parseCssColor("#ggg")).toBeNull();
    expect(parseCssColor("#12345")).toBeNull();
    expect(parseCssColor("vermelho")).toBeNull();
    expect(parseCssColor("rgb(1,2)")).toBeNull();
    expect(parseCssColor("rgb(a,b,c)")).toBeNull();
  });
});

describe("buildBarPalette", () => {
  it("interpola do início ao fim", () => {
    expect(buildBarPalette("#000000", "#ffffff", 3)).toEqual(["#000000", "#808080", "#ffffff"]);
  });
  it("casos de borda", () => {
    expect(buildBarPalette("#000", "#fff", 0)).toEqual([]);
    expect(buildBarPalette("#102030", "#fff", 1)).toEqual(["#102030"]);
    expect(buildBarPalette("xx", "#fff", 2)).toEqual(["xx", "xx"]);
    expect(buildBarPalette("#102030", "xx", 2)).toEqual(["#102030", "#102030"]);
  });
  it("concorda com interpolateBarColor", () => {
    const palette = buildBarPalette("#112233", "#aabbcc", 5);
    palette.forEach((c, i) => expect(interpolateBarColor("#112233", "#aabbcc", i, 5)).toBe(c));
  });
});

describe("interpolateBarColor", () => {
  it("devolve a cor original se `from` é inválida", () => {
    expect(interpolateBarColor("xx", "#fff", 1, 3)).toBe("xx");
  });
  it("usa `from` com 1 item e `to` no último", () => {
    expect(interpolateBarColor("#000", "#fff", 0, 1)).toBe("#000000");
    expect(interpolateBarColor("#000", "#fff", 4, 5)).toBe("#ffffff");
  });
});
