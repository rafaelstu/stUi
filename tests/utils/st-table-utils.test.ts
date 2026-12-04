import { describe, expect, it } from "vitest";
import {
  getColumnDragId,
  getPageItems,
  getRowDragId,
  moveColumnIds,
  reorderColumnIds,
  stripDragId,
  toDomIdFragment,
} from "@/components/tables/st-table/st-table-utils";
import { normalizeStTableText } from "@/components/tables/st-table";

describe("getPageItems", () => {
  it("lista todas as páginas quando são poucas", () => {
    expect(getPageItems(0, 5)).toEqual([0, 1, 2, 3, 4]);
    expect(getPageItems(0, 0)).toEqual([]);
  });

  it("usa reticências no fim, no começo e nos dois lados", () => {
    expect(getPageItems(0, 20)).toEqual([0, 1, 2, 3, 4, "ellipsis-end", 19]);
    expect(getPageItems(19, 20)).toEqual([0, "ellipsis-start", 15, 16, 17, 18, 19]);
    expect(getPageItems(10, 20)).toEqual([0, "ellipsis-start", 9, 10, 11, "ellipsis-end", 19]);
  });

  it("sempre inclui primeira e última, sem repetir itens", () => {
    for (let page = 0; page < 30; page++) {
      const items = getPageItems(page, 30);
      expect(items[0]).toBe(0);
      expect(items.at(-1)).toBe(29);
      expect(items).toContain(page);
      const numbers = items.filter((item): item is number => typeof item === "number");
      expect(new Set(numbers).size).toBe(numbers.length);
    }
  });
});

describe("normalizeStTableText", () => {
  it("remove acentos e caixa", () => {
    expect(normalizeStTableText("Ação Já")).toBe("acao ja");
    expect(normalizeStTableText(12)).toBe("12");
  });
});

describe("ids de arrasto", () => {
  it("monta e remove prefixos", () => {
    expect(stripDragId(getColumnDragId("a"))).toBe("a");
    expect(stripDragId(getRowDragId("r1"))).toBe("r1");
    expect(stripDragId("solto")).toBe("solto");
  });
  it("toDomIdFragment troca caracteres inválidos", () => {
    expect(toDomIdFragment("a b.c/1")).toBe("a_b_c_1");
  });
});

describe("reordenação de colunas", () => {
  it("reorderColumnIds preserva colunas ocultas no lugar", () => {
    expect(reorderColumnIds(["a", "x", "b", "c"], ["a", "b", "c"], "a", "c")).toEqual(["b", "x", "c", "a"]);
    expect(reorderColumnIds(["a", "b"], ["a", "b"], "a", "a")).toEqual(["a", "b"]);
    expect(reorderColumnIds(["a", "b"], ["a", "b"], "a", "zz")).toEqual(["a", "b"]);
  });
  it("moveColumnIds respeita os limites", () => {
    expect(moveColumnIds(["a", "b", "c"], ["a", "b", "c"], "b", 1)).toEqual(["a", "c", "b"]);
    expect(moveColumnIds(["a", "b", "c"], ["a", "b", "c"], "a", -1)).toEqual(["a", "b", "c"]);
    expect(moveColumnIds(["a", "b", "c"], ["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });
});
