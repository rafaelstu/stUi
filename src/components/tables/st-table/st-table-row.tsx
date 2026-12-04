import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import type { Cell, Row as TanStackRow, RowData } from "@tanstack/react-table";
import {
  type DraggableAttributes,
  type DraggableSyntheticListeners,
} from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { RowActionsMenu } from "./st-table-actions";
import type { StTableFeatures } from "./st-table-features";
import type {
  StTableRowAction,
  StTableRowMove,
  StTableSelectionMode,
} from "./st-table-types";
import {
  getColumnPinStyle,
  getColumnSizeStyle,
  getRowDragId,
} from "./st-table-utils";

// Cores opacas: a célula utilitária usa `bg-inherit`, então misturas
// translúcidas no <tr> seriam pintadas duas vezes (e ficariam mais escuras).
const ROW_HOVER_BG =
  "hover:bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))]!";
const ROW_SELECTED_BG =
  "bg-[color-mix(in_oklab,--theme(--color-primary)_15%,--theme(--color-card))] data-[state=selected]:bg-[color-mix(in_oklab,--theme(--color-primary)_15%,--theme(--color-card))]!";
const ROW_SELECTED_HOVER_BG =
  "hover:bg-[color-mix(in_oklab,--theme(--color-primary)_15%,--theme(--color-card))]! data-[state=selected]:hover:bg-[color-mix(in_oklab,--theme(--color-primary)_15%,--theme(--color-card))]!";
const ROW_SELECTED_BG_DARK =
  "dark:bg-[color-mix(in_oklab,--theme(--color-primary)_20%,--theme(--color-card))] dark:data-[state=selected]:bg-[color-mix(in_oklab,--theme(--color-primary)_20%,--theme(--color-card))]!";
const ROW_SELECTED_HOVER_BG_DARK =
  "dark:hover:bg-[color-mix(in_oklab,--theme(--color-primary)_20%,--theme(--color-card))]! dark:data-[state=selected]:hover:bg-[color-mix(in_oklab,--theme(--color-primary)_20%,--theme(--color-card))]!";
const ROW_EXPANDED_BG =
  "bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))]";
const ROW_PINNED_BG = "bg-[color-mix(in_oklab,--theme(--color-muted)_40%,--theme(--color-card))]";

export type StTableEntry<Row extends RowData> = {
  row: TanStackRow<StTableFeatures, Row>;
  isExpanded: boolean;
};

export type DataRowProps<Row extends RowData> = {
  entry: StTableEntry<Row>;
  virtualIndex?: number;
  hasUtility: boolean;
  utilityWidth: number;
  hasExpansion: boolean;
  onToggleExpanded?: (row: TanStackRow<StTableFeatures, Row>) => void;
  onToggleSelected?: (row: TanStackRow<StTableFeatures, Row>) => void;
  selectionMode?: StTableSelectionMode;
  onRowClick?: (
    row: TanStackRow<StTableFeatures, Row>,
    event: React.MouseEvent<HTMLTableRowElement>,
  ) => void;
  onRowDoubleClick?: (
    row: TanStackRow<StTableFeatures, Row>,
    event: React.MouseEvent<HTMLTableRowElement>,
  ) => void;
  canReorderRows: boolean;
  canPinRows: boolean;
  previousRowId?: string;
  nextRowId?: string;
  onRowReorder?: (move: StTableRowMove) => void;
  rowClassName?: string;
  selected: boolean;
  rowPinned: boolean;
  isDragging?: boolean;
  isDropTarget?: boolean;
  cellSelectionEnabled: boolean;
  cellSpanningEnabled: boolean;
  layoutSizing: boolean;
  dragHandleRef?: (element: HTMLElement | null) => void;
  dragHandleAttributes?: DraggableAttributes;
  dragHandleListeners?: DraggableSyntheticListeners;
  rowRef?: (element: HTMLTableRowElement | null) => void;
  rowStyle?: React.CSSProperties;
  columnsKey?: string;
  cellSelectionKey?: unknown;
  /** Rótulo legível da linha para nomes acessíveis ("Selecionar linha X"). */
  rowLabel: string;
  /** id do conteúdo expandido (alvo de `aria-controls`). */
  detailId?: string;
  /** `aria-rowindex` (1-based) quando a tabela é virtualizada. */
  ariaRowIndex?: number;
  /** Ações customizadas do menu da linha. */
  rowActions?: StTableRowAction[];
};

const isInteractiveTarget = (target: EventTarget | null): boolean =>
  target instanceof Element &&
  Boolean(
    target.closest(
      "button, a, input, select, textarea, label, [role=menuitem], [data-row-action]",
    ),
  );

/**
 * Eventos de portais (menus, popovers) borbulham pela árvore React até o
 * `<tr>`, mesmo sem serem descendentes no DOM: ignore-os.
 */
const isOutsideRow = (event: React.SyntheticEvent<HTMLTableRowElement>) =>
  !(event.target instanceof Node) ||
  !event.currentTarget.contains(event.target);

const getCellSelectionHandlers = <Row extends RowData>(
  cell: Cell<StTableFeatures, Row, unknown>,
) => ({
  onMouseDown: cell.getSelectionStartHandler(),
  onMouseEnter: cell.getSelectionExtendHandler(),
});

const getCellSelectionKeyDownHandler =
  <Row extends RowData>(cell: Cell<StTableFeatures, Row, unknown>) =>
  (event: React.KeyboardEvent<HTMLTableCellElement>) => {
    const direction = (
      {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      } as const
    )[event.key];
    if (!direction) return;
    event.preventDefault();
    if (event.shiftKey) {
      cell.table.extendCellSelection(direction);
    } else {
      cell.table.moveCellSelection(direction);
    }
  };

export const DataRow = React.memo(
  <Row extends RowData>({
    entry,
    virtualIndex,
    hasUtility,
    utilityWidth,
    hasExpansion,
    onToggleExpanded,
    onToggleSelected,
    selectionMode,
    onRowClick,
    onRowDoubleClick,
    canReorderRows,
    canPinRows,
    previousRowId,
    nextRowId,
    onRowReorder,
    rowClassName,
    selected,
    rowPinned,
    isDragging,
    isDropTarget,
    cellSelectionEnabled,
    cellSpanningEnabled,
    layoutSizing,
    dragHandleRef,
    dragHandleAttributes,
    dragHandleListeners,
    rowRef,
    rowStyle,
    rowLabel,
    detailId,
    ariaRowIndex,
    rowActions,
  }: DataRowProps<Row>) => {
    const { row, isExpanded } = entry;
    const isSelected = row.getIsSelected();
    const hasRowActions = Boolean(rowActions && rowActions.length > 0);

    return (
      <TableRow
        ref={rowRef}
        style={rowStyle}
        data-index={virtualIndex}
        data-row-id={row.id}
        data-state={selected ? "selected" : undefined}
        data-row-pinned={rowPinned || undefined}
        aria-rowindex={ariaRowIndex}
        // Com seleção de célula o foco fica nas células (roving tabindex).
        tabIndex={onRowClick && !cellSelectionEnabled ? 0 : undefined}
        className={cn(
          "border-border bg-card text-[13px] text-card-foreground",
          ROW_HOVER_BG,
          rowPinned && ROW_PINNED_BG,
          rowClassName,
          isExpanded && ROW_EXPANDED_BG,
          selected && ROW_SELECTED_BG,
          selected && ROW_SELECTED_HOVER_BG,
          selected && ROW_SELECTED_BG_DARK,
          selected && ROW_SELECTED_HOVER_BG_DARK,
          onRowClick
            ? "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            : undefined,
          isDragging && "relative z-10 opacity-60",
          isDropTarget && "ring-2 ring-primary/40 ring-inset",
        )}
        onClick={(event) => {
          if (isOutsideRow(event) || isInteractiveTarget(event.target)) return;
          onRowClick?.(row, event);
        }}
        onDoubleClick={(event) => {
          if (isOutsideRow(event) || isInteractiveTarget(event.target)) return;
          onRowDoubleClick?.(row, event);
        }}
        onKeyDown={
          onRowClick
            ? (event) => {
                // Linha clicável também responde a Enter/Espaço quando focada.
                const onCell =
                  cellSelectionEnabled &&
                  (event.target as HTMLElement).tagName === "TD";
                if (event.target !== event.currentTarget && !onCell) return;
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onRowClick(
                  row,
                  event as unknown as React.MouseEvent<HTMLTableRowElement>,
                );
              }
            : undefined
        }
      >
        {hasUtility ? (
          <TableCell
            className="sticky left-0 z-[13] bg-inherit p-1.5"
            style={{
              width: utilityWidth,
              minWidth: utilityWidth,
              maxWidth: utilityWidth,
            }}
          >
            <div className="flex items-center gap-1.5">
              {hasExpansion && row.getCanExpand() ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6 shrink-0"
                  aria-label={`Detalhes da linha ${rowLabel}`}
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? detailId : undefined}
                  onClick={(event) => {
                    event.stopPropagation();
                    onToggleExpanded?.(row);
                  }}
                >
                  {isExpanded ? (
                    <ChevronDown className="size-3.5" aria-hidden />
                  ) : (
                    <ChevronRight className="size-3.5" aria-hidden />
                  )}
                </Button>
              ) : null}
              {selectionMode ? (
                <input
                  type="checkbox"
                  className="size-3.5 shrink-0 accent-primary"
                  checked={isSelected}
                  disabled={!row.getCanSelect()}
                  aria-label={`Selecionar linha ${rowLabel}`}
                  onClick={(event) => event.stopPropagation()}
                  onChange={() => onToggleSelected?.(row)}
                />
              ) : null}
              {dragHandleListeners ? (
                <span
                  ref={dragHandleRef}
                  {...dragHandleAttributes}
                  {...dragHandleListeners}
                  className="inline-flex size-6 shrink-0 touch-none cursor-grab items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary/40 active:cursor-grabbing"
                  aria-label={`Mover linha ${rowLabel}`}
                  aria-roledescription="alça de reordenação"
                  data-row-action
                  onClick={(event) => event.stopPropagation()}
                >
                  <GripVertical className="size-3.5" aria-hidden />
                </span>
              ) : null}
              {canReorderRows ||
              (canPinRows && row.getCanPin()) ||
              hasRowActions ? (
                <RowActionsMenu
                  row={row}
                  rowLabel={rowLabel}
                  actions={rowActions}
                  canReorderRows={canReorderRows}
                  canPinRows={canPinRows}
                  previousRowId={previousRowId}
                  nextRowId={nextRowId}
                  onRowReorder={onRowReorder}
                />
              ) : null}
            </div>
          </TableCell>
        ) : null}
        {row.getVisibleCells().map((cell) => {
          if (cellSpanningEnabled && cell.getIsCovered()) return null;
          const meta = (cell.column.columnDef.meta ?? {}) as {
            width?: React.CSSProperties["width"];
            align?: React.CSSProperties["textAlign"];
            numeric?: boolean;
          };
          const selectionHandlers = cellSelectionEnabled
            ? getCellSelectionHandlers(cell)
            : {};
          const canSelectCell = cellSelectionEnabled && cell.getCanSelect();
          const isCellSelected = cellSelectionEnabled && cell.getIsSelected();

          return (
            <TableCell
              key={cell.id}
              colSpan={cellSpanningEnabled ? cell.getColSpan() : undefined}
              rowSpan={cellSpanningEnabled ? cell.getRowSpan() : undefined}
              aria-selected={canSelectCell ? isCellSelected : undefined}
              data-cell-selected={isCellSelected || undefined}
              tabIndex={canSelectCell ? cell.getTabIndex() : undefined}
              {...selectionHandlers}
              onFocus={
                canSelectCell
                  ? () => cell.table.setFocusedCell(row.id, cell.column.id)
                  : undefined
              }
              onKeyDown={
                canSelectCell ? getCellSelectionKeyDownHandler(cell) : undefined
              }
              style={{
                ...getColumnPinStyle(
                  cell.column,
                  hasUtility ? utilityWidth : 0,
                ),
                ...getColumnSizeStyle(cell.column, layoutSizing),
                ...(layoutSizing ? {} : { width: meta.width }),
                textAlign: meta.align,
              }}
              className={cn(
                "border-border px-2.5 py-2 align-middle",
                layoutSizing && "overflow-hidden text-ellipsis",
                cell.column.getIsPinned() && "bg-inherit",
                meta.numeric && "font-mono tabular-nums",
                canSelectCell &&
                  "cursor-cell select-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-inset focus-visible:outline-none",
                isCellSelected &&
                  "bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] ring-1 ring-primary/30 ring-inset dark:bg-[color-mix(in_oklab,--theme(--color-primary)_20%,--theme(--color-card))]",
              )}
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          );
        })}
      </TableRow>
    );
  },
) as <Row extends RowData>(props: DataRowProps<Row>) => React.ReactElement;

type SortableDataRowProps<Row extends RowData> = Omit<
  DataRowProps<Row>,
  | "rowRef"
  | "rowStyle"
  | "isDragging"
  | "isDropTarget"
  | "dragHandleRef"
  | "dragHandleAttributes"
  | "dragHandleListeners"
> & {
  enableRowReorder: boolean;
};

export function SortableDataRow<Row extends RowData>({
  enableRowReorder,
  ...props
}: SortableDataRowProps<Row>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: getRowDragId(props.entry.row.id),
    disabled: !enableRowReorder || props.entry.row.getIsPinned() !== false,
  });

  return (
    <DataRow
      {...props}
      rowRef={setNodeRef}
      rowStyle={{
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      dragHandleRef={setActivatorNodeRef}
      dragHandleAttributes={attributes}
      dragHandleListeners={listeners}
      isDragging={isDragging}
      isDropTarget={isOver && !isDragging}
    />
  );
}
