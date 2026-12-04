/**
 * Funções puras do `StKanban`: montagem do quadro e movimento de cards e
 * colunas. O componente usa estas funções para a prévia do arrasto e para
 * montar a lista final que os callbacks recebem.
 */

type KanbanId = string | number;

interface KanbanBoardColumn {
  id: KanbanId;
}

interface KanbanBoardItem {
  id: KanbanId;
  columnId: KanbanId;
}

/**
 * Quadro em memória. `order` guarda a ordem das colunas (um objeto com chaves
 * numéricas não mantém a ordem de inserção). `cards` guarda os cards de cada
 * coluna, na ordem de exibição.
 */
interface KanbanBoard<TItem> {
  order: string[];
  cards: Record<string, TItem[]>;
}

interface KanbanCardLocation {
  column: string;
  index: number;
}

// Os prefixos separam os ids de coluna dos ids de card: o dnd-kit usa um só
// espaço de ids, e um card pode ter o mesmo id de uma coluna.
const COLUMN_PREFIX = "column:";
const CARD_PREFIX = "card:";

const columnKeyOf = (id: KanbanId) => `${COLUMN_PREFIX}${id}`;
const cardKeyOf = (id: KanbanId) => `${CARD_PREFIX}${id}`;
const isColumnKey = (key: unknown): key is string =>
  typeof key === "string" && key.startsWith(COLUMN_PREFIX);

/** Agrupa os itens por coluna. Um item sem coluna válida fica fora do quadro. */
function buildBoard<TItem extends KanbanBoardItem>(
  columns: readonly KanbanBoardColumn[],
  items: readonly TItem[],
): KanbanBoard<TItem> {
  const cards: Record<string, TItem[]> = {};
  const order: string[] = [];
  for (const column of columns) {
    const key = columnKeyOf(column.id);
    if (key in cards) {
      if (globalThis.process?.env?.NODE_ENV !== "production") {
        console.warn(`[StKanban] id de coluna duplicado: "${column.id}" (ids são comparados como string).`);
      }
      continue;
    }
    cards[key] = [];
    order.push(key);
  }
  for (const item of items) {
    cards[columnKeyOf(item.columnId)]?.push(item);
  }
  return { order, cards };
}

function findCard<TItem extends KanbanBoardItem>(
  board: KanbanBoard<TItem>,
  cardKey: string,
): KanbanCardLocation | null {
  for (const column of board.order) {
    const index = board.cards[column].findIndex(
      (card) => cardKeyOf(card.id) === cardKey,
    );
    if (index !== -1) return { column, index };
  }
  return null;
}

/** Tira o card da coluna atual e o coloca em `toColumn`, na posição `toIndex`. */
function moveCardToColumn<TItem extends KanbanBoardItem>(
  board: KanbanBoard<TItem>,
  cardKey: string,
  toColumn: string,
  toIndex: number,
): KanbanBoard<TItem> {
  const from = findCard(board, cardKey);
  if (!from || !(toColumn in board.cards) || from.column === toColumn) {
    return board;
  }
  const card = board.cards[from.column][from.index];
  const target = board.cards[toColumn];
  const index = Math.max(0, Math.min(toIndex, target.length));
  return {
    order: board.order,
    cards: {
      ...board.cards,
      [from.column]: board.cards[from.column].filter((_, i) => i !== from.index),
      [toColumn]: [...target.slice(0, index), card, ...target.slice(index)],
    },
  };
}

function moveInArray<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Muda a posição do card dentro da coluna. */
function reorderCard<TItem>(
  board: KanbanBoard<TItem>,
  column: string,
  from: number,
  to: number,
): KanbanBoard<TItem> {
  const list = board.cards[column];
  if (!list || from === to || !list[from] || to < 0 || to >= list.length) {
    return board;
  }
  return {
    order: board.order,
    cards: { ...board.cards, [column]: moveInArray(list, from, to) },
  };
}

/**
 * Lista plana do quadro: os cards agrupados por coluna, na ordem das colunas.
 * Um card que mudou de coluna vira uma cópia com o `columnId` novo. Os itens
 * de `allItems` que não estão no quadro ficam no fim, sem mudança.
 */
function flattenBoard<
  TItem extends KanbanBoardItem,
  TColumn extends KanbanBoardColumn,
>(
  board: KanbanBoard<TItem>,
  columnByKey: ReadonlyMap<string, TColumn>,
  allItems: readonly TItem[],
): TItem[] {
  const result: TItem[] = [];
  const placed = new Set<TItem>();
  for (const key of board.order) {
    const column = columnByKey.get(key);
    if (!column) continue;
    for (const card of board.cards[key]) {
      placed.add(card);
      result.push(
        columnKeyOf(card.columnId) === key
          ? card
          : { ...card, columnId: column.id },
      );
    }
  }
  for (const item of allItems) {
    if (!placed.has(item)) result.push(item);
  }
  return result;
}

export {
  buildBoard,
  cardKeyOf,
  columnKeyOf,
  findCard,
  flattenBoard,
  isColumnKey,
  moveCardToColumn,
  moveInArray,
  reorderCard,
};
export type { KanbanBoard, KanbanCardLocation, KanbanId };
