import * as React from "react";
import type { Column, Header, RowData, Table } from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronsUpDown,
  EyeOff,
  GripVertical,
  Pin,
  PinOff,
} from "lucide-react";
import { cn } from "cn";
import { TableHead } from "@/components/ui/table";
import type { StTableFeatures } from "./st-table-features";
import { StTableMenu, StTableMenuItem } from "./st-table-menu";
import {
  getColumnDragId,
  getColumnLabel,
  getColumnPinStyle,
  getColumnSizeStyle,
} from "./st-table-utils";

type HeaderMenuProps<Row extends RowData> = {
  table: Table<StTableFeatures, Row>;
  column: Column<StTableFeatures, Row, unknown>;
  canPinColumns: boolean;
  canReorderColumns: boolean;
  canHideColumns: boolean;
  onMoveColumn: (columnId: string, offset: number) => void;
};

function HeaderMenu<Row extends RowData>({
  table,
  column,
  canPinColumns,
  canReorderColumns,
  canHideColumns,
  onMoveColumn,
}: HeaderMenuProps<Row>) {
  const centerIds = table.getCenterVisibleLeafColumns().map((item) => item.id);
  const index = centerIds.indexOf(column.id);
  const pinned = column.getIsPinned();
  const canPin = canPinColumns && (column.getCanPin() || pinned !== false);
  const canReorder = canReorderColumns && !pinned;
  const canHide = canHideColumns && column.getCanHide();

  if (!canPin && !canReorder && !canHide) return null;
  const label = getColumnLabel(column);

  return (
    <StTableMenu
      label={`Ações da coluna ${label}`}
      title={label}
      triggerClassName="size-5 opacity-60 transition-opacity group-hover/th:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100"
    >
      {canPin ? (
        <>
          <StTableMenuItem
            icon={<Pin className="-rotate-45" />}
            disabled={pinned === "start"}
            onSelect={() => column.pin("start")}
          >
            Fixar à esquerda
          </StTableMenuItem>
          <StTableMenuItem
            icon={<Pin className="rotate-45" />}
            disabled={pinned === "end"}
            onSelect={() => column.pin("end")}
          >
            Fixar à direita
          </StTableMenuItem>
          {pinned ? (
            <StTableMenuItem icon={<PinOff />} onSelect={() => column.pin(false)}>
              Desafixar
            </StTableMenuItem>
          ) : null}
        </>
      ) : null}
      {canReorder ? (
        <>
          <StTableMenuItem
            icon={<ArrowLeft />}
            disabled={index <= 0}
            onSelect={() => onMoveColumn(column.id, -1)}
          >
            Mover para esquerda
          </StTableMenuItem>
          <StTableMenuItem
            icon={<ArrowRight />}
            disabled={index < 0 || index >= centerIds.length - 1}
            onSelect={() => onMoveColumn(column.id, 1)}
          >
            Mover para direita
          </StTableMenuItem>
        </>
      ) : null}
      {canHide ? (
        <StTableMenuItem
          icon={<EyeOff />}
          onSelect={() => column.toggleVisibility(false)}
        >
          Ocultar coluna
        </StTableMenuItem>
      ) : null}
    </StTableMenu>
  );
}

type SortableLeafHeaderProps<Row extends RowData> = {
  header: Header<StTableFeatures, Row, unknown>;
  table: Table<StTableFeatures, Row>;
  canReorderColumns: boolean;
  canResizeColumns: boolean;
  canPinColumns: boolean;
  canHideColumns: boolean;
  layoutSizing: boolean;
  utilityWidth: number;
  onMoveColumn: (columnId: string, offset: number) => void;
};

export function SortableLeafHeader<Row extends RowData>({
  header,
  table,
  canReorderColumns,
  canResizeColumns,
  canPinColumns,
  canHideColumns,
  layoutSizing,
  utilityWidth,
  onMoveColumn,
}: SortableLeafHeaderProps<Row>) {
  const { column } = header;
  const pinned = column.getIsPinned();
  const sortableId = getColumnDragId(column.id);
  const sortable = useSortable({
    id: sortableId,
    disabled: !canReorderColumns || pinned !== false,
  });
  const {
    transform,
    transition,
    isDragging,
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
  } = sortable;
  const canSort = column.getCanSort();
  const sorted = column.getIsSorted();
  const isResizing = column.getIsResizing();
  const meta = (column.columnDef.meta ?? {}) as {
    width?: React.CSSProperties["width"];
    align?: React.CSSProperties["textAlign"];
  };

  const nextSort = canSort ? column.getNextSortingOrder() : false;
  const sortTitle =
    nextSort === "asc"
      ? "Ordenar em ordem crescente"
      : nextSort === "desc"
        ? "Ordenar em ordem decrescente"
        : "Remover ordenação";
  const columnLabel = getColumnLabel(column);
  const minSize = column.columnDef.minSize ?? 20;
  const maxSize = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;
  const resizeByKeyboard = (delta: number) => {
    const next = Math.min(maxSize, Math.max(minSize, column.getSize() + delta));
    table.setColumnSizing((current) => ({ ...current, [column.id]: next }));
  };

  const sortIcon =
    sorted === "asc" ? (
      <ArrowUp className="size-3.5 shrink-0" aria-hidden />
    ) : sorted === "desc" ? (
      <ArrowDown className="size-3.5 shrink-0" aria-hidden />
    ) : (
      <ChevronsUpDown className="size-3.5 shrink-0 opacity-40" aria-hidden />
    );

  return (
    <TableHead
      ref={setNodeRef}
      scope="col"
      colSpan={header.colSpan}
      rowSpan={header.rowSpan > 1 ? header.rowSpan : undefined}
      aria-sort={
        sorted === "asc"
          ? "ascending"
          : sorted === "desc"
            ? "descending"
            : canSort
              ? "none"
              : undefined
      }
      data-column-id={column.id}
      data-resizing={isResizing || undefined}
      style={{
        ...getColumnPinStyle(column, utilityWidth),
        ...getColumnSizeStyle(column, layoutSizing),
        ...(layoutSizing ? {} : { width: meta.width }),
        textAlign: meta.align,
        transform: CSS.Translate.toString(transform),
        transition,
      }}
      className={cn(
        "group/th relative h-8.5 border-b-0! bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] px-2.5 py-2 font-semibold tracking-[0.04em] text-muted-foreground shadow-[0_1px_0_--theme(--color-border)] transition-colors duration-150 dark:bg-muted",
        "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-150 after:content-['']",
        isResizing && "text-foreground after:scale-x-100",
        isDragging && "z-20 opacity-70",
      )}
    >
      <div className="flex min-w-0 items-center gap-1">
        {canReorderColumns && pinned === false ? (
          <span
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            className="-ml-1 inline-flex size-5 shrink-0 touch-none cursor-grab items-center justify-center rounded-sm text-muted-foreground/70 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/40 active:cursor-grabbing"
            aria-label={`Reordenar coluna ${getColumnLabel(column)}`}
            aria-roledescription="alça de reordenação"
          >
            <GripVertical className="size-3.5" aria-hidden />
          </span>
        ) : null}
        {canSort ? (
          <button
            type="button"
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-1 rounded text-left text-inherit outline-none select-none hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/30"
            onClick={column.getToggleSortingHandler()}
            title={sortTitle}
          >
            <span className="truncate">
              {flexRender(column.columnDef.header, header.getContext())}
            </span>
            {sortIcon}
          </button>
        ) : (
          <span className="min-w-0 flex-1 truncate">
            {flexRender(column.columnDef.header, header.getContext())}
          </span>
        )}
        <HeaderMenu
          table={table}
          column={column}
          canPinColumns={canPinColumns}
          canReorderColumns={canReorderColumns}
          canHideColumns={canHideColumns}
          onMoveColumn={onMoveColumn}
        />
      </div>
      {canResizeColumns && column.getCanResize() ? (
        <>
          <span
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label={`Redimensionar coluna ${columnLabel}`}
            aria-valuenow={Math.round(column.getSize())}
            aria-valuemin={minSize}
            aria-valuemax={maxSize === Number.MAX_SAFE_INTEGER ? undefined : maxSize}
            aria-valuetext={`${Math.round(column.getSize())} pixels`}
            title="Arraste ou use as setas para redimensionar; clique duas vezes ou Enter para restaurar"
            onKeyDown={(event) => {
              const step = event.shiftKey ? 50 : 10;
              if (event.key === "ArrowLeft") resizeByKeyboard(-step);
              else if (event.key === "ArrowRight") resizeByKeyboard(step);
              else if (event.key === "Enter") column.resetSize();
              else return;
              event.preventDefault();
              event.stopPropagation();
            }}
            className={cn(
              "absolute top-0 right-0 z-10 h-full w-1.5 cursor-col-resize touch-none outline-none select-none focus-visible:bg-primary/60 focus-visible:opacity-100",
              "transition-[background-color,box-shadow,opacity] duration-150",
              "before:pointer-events-none before:absolute before:inset-y-1 before:left-1/2 before:w-px before:-translate-x-1/2 before:rounded-full before:bg-primary/0 before:transition-[width,background-color,box-shadow] before:duration-150",
              isResizing
                ? "bg-primary/50 opacity-100 before:w-[3px] before:bg-primary before:shadow-[0_0_8px_color-mix(in_oklab,--theme(--color-primary)_55%,transparent)]"
                : "bg-primary/15 opacity-30 before:bg-primary/40 hover:bg-primary/30 hover:opacity-100 hover:before:w-[2px] hover:before:bg-primary/60",
            )}
            onMouseDown={header.getResizeHandler()}
            onTouchStart={header.getResizeHandler()}
            onDoubleClick={() => column.resetSize()}
          />
          {isResizing ? (
            <span
              aria-hidden="true"
              data-column-resize-badge=""
              className="pointer-events-none absolute top-full right-0 z-30 mt-1 inline-flex min-w-14 items-center justify-center rounded-md border bg-popover px-1.5 py-1 font-mono text-[10px] leading-none font-medium text-popover-foreground tabular-nums shadow-md animate-in fade-in zoom-in-95 duration-150"
            >
              {Math.round(column.getSize())}px
            </span>
          ) : null}
        </>
      ) : null}
    </TableHead>
  );
}
