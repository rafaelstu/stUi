import { useId } from "react";
import type {
  ReactTable,
  Row as TanStackRow,
  RowData,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Pin,
  PinOff,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { StTableFeatures } from "./st-table-features";
import {
  StTableMenu,
  StTableMenuItem,
  StTableMenuSeparator,
} from "./st-table-menu";
import type { StTableRowAction, StTableRowMove } from "./st-table-types";
import { getPageItems } from "./st-table-utils";

type RowActionsMenuProps<Row extends RowData> = {
  row: TanStackRow<StTableFeatures, Row>;
  /** Rótulo legível da linha (usado no nome acessível do botão). */
  rowLabel?: string;
  canReorderRows: boolean;
  canPinRows: boolean;
  previousRowId?: string;
  nextRowId?: string;
  onRowReorder?: (move: StTableRowMove) => void;
  /** Ações customizadas (`rowActions` do StTable). */
  actions?: StTableRowAction[];
};

export function RowActionsMenu<Row extends RowData>({
  row,
  rowLabel,
  canReorderRows,
  canPinRows,
  previousRowId,
  nextRowId,
  onRowReorder,
  actions = [],
}: RowActionsMenuProps<Row>) {
  const showPin = canPinRows && row.getCanPin();
  const showReorder = canReorderRows && Boolean(onRowReorder);
  if (!showPin && !showReorder && actions.length === 0) return null;

  const pinned = row.getIsPinned();
  const label = rowLabel ?? row.id;

  return (
    <StTableMenu label={`Ações da linha ${label}`} title={`Linha ${label}`}>
      {actions.map((action) => (
        <StTableMenuItem
          key={action.id ?? action.label}
          icon={action.icon}
          disabled={action.disabled}
          destructive={action.destructive}
          onSelect={action.onSelect}
        >
          {action.label}
        </StTableMenuItem>
      ))}
      {actions.length > 0 && (showPin || showReorder) ? (
        <StTableMenuSeparator />
      ) : null}
      {showPin ? (
        <>
          <StTableMenuItem
            icon={<Pin />}
            disabled={pinned === "top"}
            onSelect={() => row.pin("top")}
          >
            Fixar no topo
          </StTableMenuItem>
          <StTableMenuItem
            icon={<Pin className="rotate-180" />}
            disabled={pinned === "bottom"}
            onSelect={() => row.pin("bottom")}
          >
            Fixar no rodapé
          </StTableMenuItem>
          {pinned ? (
            <StTableMenuItem icon={<PinOff />} onSelect={() => row.pin(false)}>
              Desafixar
            </StTableMenuItem>
          ) : null}
        </>
      ) : null}
      {showReorder && onRowReorder ? (
        <>
          <StTableMenuItem
            icon={<ArrowUp />}
            disabled={!previousRowId || pinned !== false}
            onSelect={() =>
              previousRowId &&
              onRowReorder({
                activeId: row.id,
                overId: previousRowId,
                position: "before",
              })
            }
          >
            Mover para cima
          </StTableMenuItem>
          <StTableMenuItem
            icon={<ArrowDown />}
            disabled={!nextRowId || pinned !== false}
            onSelect={() =>
              nextRowId &&
              onRowReorder({
                activeId: row.id,
                overId: nextRowId,
                position: "after",
              })
            }
          >
            Mover para baixo
          </StTableMenuItem>
        </>
      ) : null}
    </StTableMenu>
  );
}

type PaginationProps<Row extends RowData> = {
  table: ReactTable<StTableFeatures, Row>;
  show: boolean;
  pageSizeOptions?: number[];
};

export function StTablePagination<Row extends RowData>({
  table,
  show,
  pageSizeOptions = [10, 25, 50, 100],
}: PaginationProps<Row>) {
  const selectId = useId();
  const pageSize = table.state.pagination.pageSize;
  const pageIndex = table.state.pagination.pageIndex;
  const pageCount = Math.max(1, table.getPageCount());
  const sizeOptions = pageSizeOptions.includes(pageSize)
    ? pageSizeOptions
    : [...pageSizeOptions, pageSize].sort((a, b) => a - b);

  if (!show || !Number.isFinite(pageSize) || pageCount <= 1) return null;

  const pageItems = getPageItems(pageIndex, pageCount);
  const navButtonClass = "size-8 sm:size-7";

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
      <div className="flex items-center gap-1.5">
        <label htmlFor={selectId}>Linhas por página</label>
        <select
          id={selectId}
          className="h-8 rounded-md border border-input bg-transparent px-1.5 text-xs text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:h-7"
          value={pageSize}
          onChange={(event) => table.setPageSize(Number(event.target.value))}
        >
          {sizeOptions.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>
      <span className="tabular-nums">
        Página {pageIndex + 1} de {pageCount}
      </span>
      <nav aria-label="Paginação da tabela">
        <ul className="flex flex-wrap items-center gap-0.5">
          <li>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={navButtonClass}
              aria-label="Primeira página"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.firstPage()}
            >
              <ChevronsLeft className="size-3.5" aria-hidden />
            </Button>
          </li>
          <li>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={navButtonClass}
              aria-label="Página anterior"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="size-3.5" aria-hidden />
            </Button>
          </li>
          {pageItems.map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <Button
                  type="button"
                  variant={item === pageIndex ? "outline" : "ghost"}
                  size="icon"
                  className={cn(
                    navButtonClass,
                    "w-auto min-w-8 px-1.5 font-mono tabular-nums sm:min-w-7",
                    item === pageIndex && "font-semibold text-foreground",
                  )}
                  aria-label={`Página ${item + 1}`}
                  aria-current={item === pageIndex ? "page" : undefined}
                  onClick={() => table.setPageIndex(item)}
                >
                  {item + 1}
                </Button>
              </li>
            ) : (
              <li key={item} aria-hidden="true" className="px-1 select-none">
                …
              </li>
            ),
          )}
          <li>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={navButtonClass}
              aria-label="Próxima página"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              <ChevronRight className="size-3.5" aria-hidden />
            </Button>
          </li>
          <li>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={navButtonClass}
              aria-label="Última página"
              disabled={!table.getCanLastPage()}
              onClick={() => table.lastPage()}
            >
              <ChevronsRight className="size-3.5" aria-hidden />
            </Button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
