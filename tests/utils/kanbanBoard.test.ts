import { describe, expect, it, vi } from "vitest";
import {
  buildBoard,
  cardKeyOf,
  columnKeyOf,
  findCard,
  flattenBoard,
  isColumnKey,
  moveCardToColumn,
  moveInArray,
  reorderCard,
} from "@/utils/kanbanBoard";

const columns = [{ id: "a" }, { id: "b" }, { id: 3 }];
const items = [
  { id: 1, columnId: "a" },
  { id: 2, columnId: "a" },
  { id: 3, columnId: "b" },
  { id: 4, columnId: "inexistente" },
];

describe("kanbanBoard", () => {
  it("separa ids de coluna e de card com prefixos", () => {
    expect(columnKeyOf(3)).toBe("column:3");
    expect(cardKeyOf(3)).toBe("card:3");
    expect(isColumnKey("column:3")).toBe(true);
    expect(isColumnKey("card:3")).toBe(false);
    expect(isColumnKey(3)).toBe(false);
  });

  it("monta o quadro na ordem das colunas e ignora colunas duplicadas", () => {
    const board = buildBoard([...columns, { id: "a" }], items);
    expect(board.order).toEqual(["column:a", "column:b", "column:3"]);
    expect(board.cards["column:a"].map((c) => c.id)).toEqual([1, 2]);
    expect(board.cards["column:b"].map((c) => c.id)).toEqual([3]);
    expect(board.cards["column:3"]).toEqual([]);
  });

  it("encontra o card pela chave", () => {
    const board = buildBoard(columns, items);
    expect(findCard(board, "card:2")).toEqual({ column: "column:a", index: 1 });
    expect(findCard(board, "card:4")).toBeNull();
  });

  it("move o card para outra coluna limitando o índice", () => {
    const board = buildBoard(columns, items);
    const next = moveCardToColumn(board, "card:1", "column:b", 99);
    expect(next.cards["column:a"].map((c) => c.id)).toEqual([2]);
    expect(next.cards["column:b"].map((c) => c.id)).toEqual([3, 1]);
    const first = moveCardToColumn(board, "card:1", "column:b", -5);
    expect(first.cards["column:b"].map((c) => c.id)).toEqual([1, 3]);
  });

  it("não muda o quadro em movimentos inválidos", () => {
    const board = buildBoard(columns, items);
    expect(moveCardToColumn(board, "card:1", "column:a", 0)).toBe(board);
    expect(moveCardToColumn(board, "card:99", "column:b", 0)).toBe(board);
    expect(moveCardToColumn(board, "card:1", "column:zz", 0)).toBe(board);
    expect(reorderCard(board, "column:a", 0, 0)).toBe(board);
    expect(reorderCard(board, "column:a", 0, 5)).toBe(board);
    expect(reorderCard(board, "column:zz", 0, 1)).toBe(board);
  });

  it("reordena dentro da coluna", () => {
    const board = buildBoard(columns, items);
    const next = reorderCard(board, "column:a", 0, 1);
    expect(next.cards["column:a"].map((c) => c.id)).toEqual([2, 1]);
    expect(board.cards["column:a"].map((c) => c.id)).toEqual([1, 2]);
  });

  it("moveInArray não altera a lista original", () => {
    const list = ["x", "y", "z"];
    expect(moveInArray(list, 0, 2)).toEqual(["y", "z", "x"]);
    expect(list).toEqual(["x", "y", "z"]);
  });

  it("achata o quadro com o columnId novo e mantém os itens fora do quadro", () => {
    const board = moveCardToColumn(buildBoard(columns, items), "card:2", "column:3", 0);
    const columnByKey = new Map(columns.map((c) => [columnKeyOf(c.id), c]));
    const flat = flattenBoard(board, columnByKey, items);
    expect(flat.map((c) => c.id)).toEqual([1, 3, 2, 4]);
    expect(flat.find((c) => c.id === 2)?.columnId).toBe(3);
    // Itens não movidos mantêm a mesma referência.
    expect(flat[0]).toBe(items[0]);
    expect(flat[3]).toBe(items[3]);
  });
});

describe("buildBoard: ids duplicados", () => {
  it("avisa em dev quando 1 e \"1\" colidem", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    buildBoard([{ id: 1 }, { id: "1" }], []);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});
