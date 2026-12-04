import type { CSSProperties } from "react";
import type {
  Column,
  Row as TanStackRow,
  RowData,
} from "@tanstack/react-table";
import { arrayMove } from "@dnd-kit/sortable";
import type { StTableFeatures } from "./st-table-features";


export const COLUMN_DRAG_PREFIX = "column:";
export const ROW_DRAG_PREFIX = "row:";

export function getColumnDragId(columnId: string): string {
  return `${COLUMN_DRAG_PREFIX}${columnId}`;
}

export function getRowDragId(rowId: string): string {
  return `${ROW_DRAG_PREFIX}${rowId}`;
}

export function stripDragId(id: string): string {
  if (id.startsWith(COLUMN_DRAG_PREFIX)) {
    return id.slice(COLUMN_DRAG_PREFIX.length);
  }
  if (id.startsWith(ROW_DRAG_PREFIX)) {
    return id.slice(ROW_DRAG_PREFIX.length);
  }
  return id;
}

export function getColumnPinStyle<
  Row extends RowData,
  TValue = unknown,
>(
  column: Column<StTableFeatures, Row, TValue>,
  leadingWidth: number,
): CSSProperties | undefined {
  const pinned = column.getIsPinned();
  if (pinned === "start") {
    return {
      position: "sticky",
      left: leadingWidth + column.getStart("start"),
      zIndex: 12,
    };
  }
  if (pinned === "end") {
    return {
      position: "sticky",
      right: column.getAfter("end"),
      zIndex: 12,
    };
  }
  return undefined;
}

export function getColumnSizeStyle<
  Row extends RowData,
  TValue = unknown,
>(
  column: Column<StTableFeatures, Row, TValue>,
  sizing: boolean,
): CSSProperties | undefined {
  if (!sizing) return undefined;
  const size = column.getSize();
  return { width: size, minWidth: size, maxWidth: size };
}

export function reorderColumnIds(
  fullIds: string[],
  visibleIds: string[],
  activeId: string,
  overId: string,
): string[] {
  const from = visibleIds.indexOf(activeId);
  const to = visibleIds.indexOf(overId);
  if (from < 0 || to < 0 || from === to) return fullIds;
  const nextVisible = arrayMove(visibleIds, from, to);
  const visibleSet = new Set(visibleIds);
  let index = 0;
  return fullIds.map((id) =>
    visibleSet.has(id) ? nextVisible[index++] : id,
  );
}

export function moveColumnIds(
  fullIds: string[],
  visibleIds: string[],
  activeId: string,
  offset: number,
): string[] {
  const from = visibleIds.indexOf(activeId);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= visibleIds.length) return fullIds;
  const nextVisible = arrayMove(visibleIds, from, to);
  const visibleSet = new Set(visibleIds);
  let index = 0;
  return fullIds.map((id) =>
    visibleSet.has(id) ? nextVisible[index++] : id,
  );
}

export function getColumnLabel<
  Row extends RowData,
  TValue = unknown,
>(column: Column<StTableFeatures, Row, TValue>): string {
  const label = column.columnDef.meta?.label;
  if (label) return label;
  const header = column.columnDef.header;
  return typeof header === "string" ? header : column.id;
}

/**
 * Rótulo padrão de uma linha para nomes acessíveis ("Selecionar linha X"):
 * primeiro valor string/número não vazio das colunas visíveis; senão o id.
 */
export function getDefaultRowLabel<Row extends RowData>(
  row: TanStackRow<StTableFeatures, Row>,
): string {
  for (const cell of row.getVisibleCells()) {
    if (!cell.column.accessorFn) continue;
    const value = cell.getValue();
    if (typeof value === "string" && value.trim() !== "") return value;
    if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return row.id;
}

/** Converte um valor arbitrário em fragmento seguro para atributos `id`. */
export function toDomIdFragment(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, "_");
}

export type StTablePageItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Lista de páginas (base 0) para a paginação numerada, com reticências:
 * sempre primeira e última, e `siblings` vizinhos da página atual.
 */
export function getPageItems(
  pageIndex: number,
  pageCount: number,
  siblings = 1,
): StTablePageItem[] {
  if (pageCount <= 0) return [];
  const total = siblings * 2 + 5;
  if (pageCount <= total) {
    return Array.from({ length: pageCount }, (_, index) => index);
  }
  const last = pageCount - 1;
  const current = Math.min(Math.max(pageIndex, 0), last);
  const start = Math.max(1, Math.min(current - siblings, last - 1 - siblings * 2 - 1));
  const end = Math.min(last - 1, Math.max(current + siblings, siblings * 2 + 2));
  const items: StTablePageItem[] = [0];
  // Reticências só quando escondem 2+ páginas; uma única vira o número.
  if (start === 2) items.push(1);
  else if (start > 2) items.push("ellipsis-start");
  for (let index = start; index <= end; index++) items.push(index);
  if (end === last - 2) items.push(last - 1);
  else if (end < last - 2) items.push("ellipsis-end");
  items.push(last);
  return items;
}
