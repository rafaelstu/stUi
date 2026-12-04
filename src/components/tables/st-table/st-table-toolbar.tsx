import * as React from "react";
import type { ReactTable, RowData, Table } from "@tanstack/react-table";
import { Columns3, Search, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { StTableFeatures } from "./st-table-features";
import { getColumnLabel } from "./st-table-utils";

type TableTextFilterProps = {
  value: string;
  onCommit: (value: string) => void;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
  debounceMs?: number;
  type?: "text" | "search";
};

export function TableTextFilter({
  value,
  onCommit,
  placeholder,
  "aria-label": ariaLabel,
  className,
  debounceMs = 300,
  type = "text",
}: TableTextFilterProps) {
  const [draft, setDraft] = React.useState(value);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  React.useLayoutEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = undefined;
    // oxlint-disable-next-line react/set-state-in-effect
    setDraft(value);
  }, [value]);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <Input
      type={type}
      value={draft}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={cn("h-8 min-w-17.5 text-xs", className)}
      onChange={(event) => {
        const next = event.target.value;
        setDraft(next);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => onCommit(next), debounceMs);
      }}
      onKeyDown={(event) => {
        // Enter aplica o filtro na hora, sem esperar o debounce.
        if (event.key !== "Enter") return;
        if (timer.current) clearTimeout(timer.current);
        timer.current = undefined;
        onCommit(event.currentTarget.value);
      }}
    />
  );
}

function ColumnVisibilityMenu<Row extends RowData>({
  table,
}: {
  table: Table<StTableFeatures, Row>;
}) {
  const columns = table
    .getAllLeafColumns()
    .filter((column) => column.getCanHide());

  if (columns.length === 0) return null;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            title="Mostrar ou ocultar colunas"
          >
            <Columns3 className="size-3.5" aria-hidden />
            Colunas
          </Button>
        }
      />
      <PopoverContent align="end" className="w-60">
        <PopoverTitle>Colunas visíveis</PopoverTitle>
        <div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
          {columns.map((column) => (
            <label
              key={column.id}
              className="flex cursor-pointer items-center gap-2 rounded-sm px-1.5 py-1 text-xs hover:bg-muted"
            >
              <input
                type="checkbox"
                className="size-3.5 accent-primary"
                checked={column.getIsVisible()}
                onChange={(event) => column.toggleVisibility(event.target.checked)}
              />
              <span className="truncate">
                {getColumnLabel(column)}
              </span>
            </label>
          ))}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 justify-start px-1.5 text-xs"
          onClick={() => table.setColumnVisibility({})}
        >
          Mostrar todas
        </Button>
      </PopoverContent>
    </Popover>
  );
}

type ToolbarProps<Row extends RowData> = {
  table: ReactTable<StTableFeatures, Row>;
  showGlobalFilter: boolean;
  globalFilterPlaceholder?: string;
  showColumnVisibility: boolean;
  toolbar?: React.ReactNode;
  filterDebounceMs: number;
};

export function StTableToolbar<Row extends RowData>({
  table,
  showGlobalFilter,
  globalFilterPlaceholder,
  showColumnVisibility,
  toolbar,
  filterDebounceMs,
}: ToolbarProps<Row>) {
  const globalFilter = String(table.state.globalFilter ?? "");

  return (
    <div
      role="group"
      aria-label="Ferramentas da tabela"
      className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2"
    >
      {showGlobalFilter ? (
        <div className="relative w-64 max-w-full">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <TableTextFilter
            value={globalFilter}
            onCommit={(value) =>
              table.setGlobalFilter(value === "" ? undefined : value)
            }
            placeholder={globalFilterPlaceholder ?? "Buscar em todas as colunas…"}
            aria-label="Buscar na tabela"
            type="search"
            className="pr-7 pl-7 [&::-webkit-search-cancel-button]:hidden"
            debounceMs={filterDebounceMs}
          />
          {globalFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-0.5 size-6 -translate-y-1/2"
              aria-label="Limpar filtro global"
              onClick={() => table.setGlobalFilter(undefined)}
            >
              <X className="size-3" aria-hidden />
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className="ml-auto flex items-center gap-2">
        {toolbar}
        {showColumnVisibility ? (
          <ColumnVisibilityMenu table={table} />
        ) : null}
      </div>
    </div>
  );
}
