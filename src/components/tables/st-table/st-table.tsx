import {
  type CSSProperties,
  type ComponentType,
  type ReactNode,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  flexRender,
  type CellContext,
  type Column,
  type ColumnFiltersState,
  type ExpandedState,
  type OnChangeFn,
  type Row as TanStackRow,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Table as TanStackTable,
} from "@tanstack/react-table";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type ScreenReaderInstructions,
  type UniqueIdentifier,
  type KeyboardCoordinateGetter,
  type Modifier,
} from "@dnd-kit/core";
import {
  restrictToHorizontalAxis,
  restrictToVerticalAxis,
} from "@dnd-kit/modifiers";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { hasTableLayout, useTableViewport } from "./useTableViewport";
import { useTablePagination } from "./useTablePagination";
import {
  useStTable,
  type StTableColumnDef,
  type StTableFeatures,
  type UseStTableOptions,
} from "./useStTable";
import type { StTableCustomFilterProps } from "./st-table-features";
import { StTablePagination } from "./st-table-actions";
import { SortableLeafHeader } from "./st-table-header";
import { DataRow, SortableDataRow } from "./st-table-row";
import { StTableToolbar, TableTextFilter } from "./st-table-toolbar";
import type {
  StTableRowAction,
  StTableRowMove,
  StTableSelectionMode,
} from "./st-table-types";
import {
  COLUMN_DRAG_PREFIX,
  ROW_DRAG_PREFIX,
  getColumnDragId,
  getColumnLabel,
  getColumnPinStyle,
  getColumnSizeStyle,
  getDefaultRowLabel,
  getRowDragId,
  moveColumnIds,
  reorderColumnIds,
  stripDragId,
  toDomIdFragment,
} from "./st-table-utils";

import { Spinner } from "@/components/ui/spinner";
import {
  StLoaderSquares,
  type StLoaderSquaresVariant,
} from "@/components/loaders/loader-squares";
import {
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "cn";

export type RowKey = string | number;

export type StTablePagination = {
  hasNextPage: boolean;
  isLoadingMore: boolean;
  loadMore: () => void | Promise<void>;
  threshold?: number;
};

export type StTableExpandedProps<
  Row extends RowData,
  Context = undefined,
> = {
  row: Row;
  rowId: RowKey;
  collapse: () => void;
  context?: Context;
};

export type StTableRowTone =
  "success" | "warning" | "danger" | "info" | "muted" | null;

export type StTableLoader =
  "spinner" | "squares" | "square-snake" | ReactNode;

export type StTableStatusContext<Row extends RowData> = {
  /** Mesmo valor do texto padrão: `totalCount` ou as linhas filtradas. */
  total: number;
  /** Linhas filtradas e ordenadas, antes da paginação client-side. */
  rows: Row[];
  table: TanStackTable<StTableFeatures, Row>;
};

/**
 * - `true` (padrão): mostra "Total de registros: N".
 * - `false` / `null`: não mostra nada.
 * - string / JSX: mostra o conteúdo informado.
 * - função: recebe o contexto e retorna o conteúdo.
 */
export type StTableStatusContent<Row extends RowData> =
  | boolean
  | ReactNode
  | ((context: StTableStatusContext<Row>) => ReactNode);

function isSquaresLoader(
  loader: StTableLoader,
): loader is StLoaderSquaresVariant {
  return loader === "squares" || loader === "square-snake";
}

export interface StTableProps<
  Row extends RowData,
  ExpandedContext = undefined,
> {
  data: Row[];
  columns: StTableColumnDef<Row>[];
  getRowId: (row: Row) => RowKey;
  /** Estado controlado de ordenação (omitido = interno). */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Estado controlado de filtros (omitido = interno). */
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  /** Estado controlado de expansão (omitido = interno). */
  expanded?: ExpandedState;
  onExpandedChange?: OnChangeFn<ExpandedState>;
  /**
   * Ordenação manual (server-side): o header atualiza o estado e avisa
   * via `onSortingChange`, mas quem reordena `data` é o pai.
   * `false` = TanStack ordena client-side. Default: true.
   */
  manualSorting?: boolean;
  /**
   * Filtro manual (server-side): idem para `columnFilters`.
   * `false` = TanStack filtra client-side. Default: true.
   */
  manualFiltering?: boolean;
  getRowCanExpand?: (row: Row) => boolean;
  virtualized?: boolean;
  height?: CSSProperties["height"];
  estimateRowHeight?: number;
  overscan?: number;
  pagination?: StTablePagination;
  totalCount?: number;
  loading?: boolean;
  loader?: StTableLoader;
  filterDebounceMs?: number;
  showFilters?: boolean;
  expandedComponent?: ComponentType<
    StTableExpandedProps<Row, ExpandedContext>
  >;
  expandedContext?: ExpandedContext;
  onRowClick?: (row: Row) => void;
  onRowDoubleClick?: (row: Row) => void;
  /**
   * Legenda da tabela (`<caption>`), lida por leitores de tela.
   * Por padrão fica visualmente oculta; use `showCaption` para exibi-la.
   */
  caption?: string;
  /** Exibe a legenda visualmente (abaixo da tabela). Default: false. */
  showCaption?: boolean;
  /**
   * Rótulo legível de cada linha, usado nos nomes acessíveis
   * ("Selecionar linha X", "Detalhes da linha X", anúncios de arrastar).
   * Padrão: primeiro valor de texto/número visível da linha, senão o id.
   */
  getRowLabel?: (row: Row) => string;
  /** Ações customizadas exibidas no menu "Ações da linha". */
  rowActions?: (row: Row) => StTableRowAction[];
  /**
   * Estado de erro: substitui as linhas por uma mensagem com `role="alert"`.
   * Aceita JSX (ex.: mensagem + botão "Tentar novamente").
   */
  error?: ReactNode;
  /** Opções do seletor "Linhas por página". Default: [10, 25, 50, 100]. */
  pageSizeOptions?: number[];
  /** Estado controlado do filtro global (omitido = interno). */
  globalFilter?: string;
  onGlobalFilterChange?: OnChangeFn<string | undefined>;
  /**
   * Região `aria-live` (visualmente oculta) que anuncia carregamento,
   * total de registros, página e seleção. Default: true.
   */
  announceChanges?: boolean;
  emptyMessage?: string | ReactNode;
  className?: string;
  /**
   * Destaque de linha legado. Para seleção real use `selectionMode`.
   * @deprecated Use `selectionMode` + `rowSelection`.
   */
  selectedRowId?: RowKey | null;
  selectionMode?: StTableSelectionMode;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  /** Seleciona a linha ao clicar nela. Default: false. */
  selectOnRowClick?: boolean;
  showGlobalFilter?: boolean;
  globalFilterPlaceholder?: string;
  showColumnVisibility?: boolean;
  toolbar?: ReactNode;
  enableColumnReorder?: boolean;
  enableColumnResize?: boolean;
  /**
   * Permite fixar colunas interativamente pelo menu do header.
   * Para já iniciar fixada, use `meta.pinned` na definição da coluna.
   */
  enableColumnPinning?: boolean;
  /** Exibe "Ocultar coluna" no menu do header. Default: false. */
  enableColumnHiding?: boolean;
  enableRowReorder?: boolean;
  onRowReorder?: (move: StTableRowMove) => void;
  enableRowPinning?: boolean;
  /** Paginação client-side. Default: Infinity (sem paginação). */
  pageSize?: number;
  showPagination?: boolean;
  /**
   * Conteúdo do lado esquerdo da barra inferior.
   * `true` (padrão) mostra "Total de registros: N"; `false`/`null` oculta.
   * Sem conteúdo e sem paginação visível, a barra inteira fica oculta.
   */
  statusContent?: StTableStatusContent<Row>;
  enableCellSelection?: boolean;
  enableCellSpanning?: boolean;
  getRowTone?: (row: Row, rowIndex: number) => StTableRowTone;
  getRowClassName?: (row: Row, rowIndex: number) => string | undefined;
  /**
   * Opções repassadas ao useStTable. Overrides rasos vencem
   * os defaults do componente (estado controlado tem precedência final).
   */
  tableConfig?: Partial<UseStTableOptions<Row>>;
}

const ROW_HEIGHT = 50;
/** Faixa mínima de colunas não fixadas visível entre os dois lados fixados. */
const MIN_UNPINNED_VISIBLE_WIDTH = 96;

type Entry<Row extends RowData> = {
  key: string;
  type: "row" | "expanded";
  row: TanStackRow<StTableFeatures, Row>;
  isExpanded: boolean;
};

const ROW_TONE_CLASSES: Record<Exclude<StTableRowTone, null>, string> = {
  success:
    "bg-[color-mix(in_oklab,--theme(--color-emerald-500)_10%,--theme(--color-card))] hover:bg-[color-mix(in_oklab,--theme(--color-emerald-500)_20%,--theme(--color-card))]! dark:bg-[color-mix(in_oklab,--theme(--color-emerald-500)_15%,--theme(--color-card))] dark:hover:bg-[color-mix(in_oklab,--theme(--color-emerald-500)_25%,--theme(--color-card))]!",
  warning:
    "bg-[color-mix(in_oklab,--theme(--color-amber-500)_15%,--theme(--color-card))] hover:bg-[color-mix(in_oklab,--theme(--color-amber-500)_25%,--theme(--color-card))]! dark:bg-[color-mix(in_oklab,--theme(--color-amber-500)_20%,--theme(--color-card))] dark:hover:bg-[color-mix(in_oklab,--theme(--color-amber-500)_30%,--theme(--color-card))]!",
  danger:
    "bg-[color-mix(in_oklab,--theme(--color-destructive)_10%,--theme(--color-card))] hover:bg-[color-mix(in_oklab,--theme(--color-destructive)_20%,--theme(--color-card))]! dark:bg-[color-mix(in_oklab,--theme(--color-destructive)_20%,--theme(--color-card))] dark:hover:bg-[color-mix(in_oklab,--theme(--color-destructive)_30%,--theme(--color-card))]!",
  info: "bg-[color-mix(in_oklab,--theme(--color-sky-500)_10%,--theme(--color-card))] hover:bg-[color-mix(in_oklab,--theme(--color-sky-500)_20%,--theme(--color-card))]! dark:bg-[color-mix(in_oklab,--theme(--color-sky-500)_15%,--theme(--color-card))] dark:hover:bg-[color-mix(in_oklab,--theme(--color-sky-500)_25%,--theme(--color-card))]!",
  muted: "bg-muted hover:bg-muted! dark:bg-muted dark:hover:bg-muted!",
};

const getNumberValue = (value: unknown) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value !== "string") return 0;

  const parsed = Number(value.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatTotal = (value: number) => value.toLocaleString("pt-BR");

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const plural = (count: number, singular: string, pluralForm: string) =>
  `${formatTotal(count)} ${count === 1 ? singular : pluralForm}`;

const DND_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    "Para reordenar, pressione Espaço ou Enter para pegar o item. " +
    "Use as setas para mover, Espaço ou Enter para soltar e Esc para cancelar.",
};

const tableDragModifier: Modifier = (args) =>
  String(args.active?.id ?? "").startsWith(COLUMN_DRAG_PREFIX)
    ? restrictToHorizontalAxis(args)
    : restrictToVerticalAxis(args);

const tableCollisionDetection: CollisionDetection = (args) => {
  const activeId = String(args.active.id);
  const prefix = activeId.startsWith(COLUMN_DRAG_PREFIX)
    ? COLUMN_DRAG_PREFIX
    : ROW_DRAG_PREFIX;
  return closestCenter({
    ...args,
    droppableContainers: args.droppableContainers.filter((container) =>
      String(container.id).startsWith(prefix),
    ),
  });
};

const tableKeyboardCoordinates: KeyboardCoordinateGetter = (event, args) => {
  const activeId = String(args.active);
  const prefix = activeId.startsWith(COLUMN_DRAG_PREFIX)
    ? COLUMN_DRAG_PREFIX
    : ROW_DRAG_PREFIX;
  const containers = args.context.droppableContainers;
  const filteredContainers = {
    getEnabled: () =>
      containers
        .getEnabled()
        .filter((container) => String(container.id).startsWith(prefix)),
    get: (id: Parameters<typeof containers.get>[0]) => containers.get(id),
  } as unknown as typeof containers;
  return sortableKeyboardCoordinates(event, {
    ...args,
    context: {
      ...args.context,
      droppableContainers: filteredContainers,
    },
  });
};

/**
 * Paridade com o legado: sem `footer` explícito, a soma (`meta.sum`)
 * é renderizada com o próprio `cell` da coluna aplicado ao valor
 * agregado (antes era o `customFormatter` aplicado ao total).
 * `row`/`cell` apontam para a primeira linha — mesmo papel do
 * `sumRow = data[0]` antigo. Sem `cell`, cai no total numérico cru.
 */
function renderAutoSumFooter<Row extends RowData, TValue>(
  table: TanStackTable<StTableFeatures, Row>,
  column: Column<StTableFeatures, Row, TValue>,
): ReactNode {
  const aggregated = column.getAggregationValue() as TValue;
  const cellDef = column.columnDef.cell;
  if (cellDef == null) return formatTotal(getNumberValue(aggregated));

  const firstRow = table.getRowModel().rows[0];
  const firstCell = firstRow
    ?.getAllCells()
    .find((candidate) => candidate.column.id === column.id);
  if (!firstRow || !firstCell) return formatTotal(getNumberValue(aggregated));

  return flexRender(cellDef, {
    table,
    column,
    row: firstRow,
    cell: Object.assign(
      Object.create(Object.getPrototypeOf(firstCell)),
      firstCell,
      {
        getValue: () => aggregated,
        renderValue: () => aggregated,
      },
    ),
    getValue: () => aggregated,
    renderValue: () => aggregated,
  } as unknown as CellContext<StTableFeatures, Row, TValue>);
}

const StTableBase = <Row extends RowData, ExpandedContext = undefined>({
  data,
  columns,
  getRowId,
  sorting,
  onSortingChange,
  columnFilters,
  onColumnFiltersChange,
  expanded: expandedProp,
  onExpandedChange,
  manualSorting: manualSortingProp,
  manualFiltering: manualFilteringProp,
  getRowCanExpand,
  virtualized = false,
  height,
  estimateRowHeight = ROW_HEIGHT,
  overscan = 4,
  pagination,
  totalCount,
  loading = false,
  loader = "spinner",
  filterDebounceMs = 350,
  showFilters: showFiltersProp,
  expandedComponent: ExpandedComponent,
  expandedContext,
  onRowClick,
  onRowDoubleClick,
  caption = "Tabela de dados com filtros e ordenação por coluna.",
  showCaption = false,
  getRowLabel,
  rowActions,
  error,
  pageSizeOptions,
  globalFilter,
  onGlobalFilterChange,
  announceChanges = true,
  emptyMessage = "Nenhum registro encontrado.",
  className,
  selectedRowId,
  selectionMode,
  rowSelection,
  onRowSelectionChange,
  selectOnRowClick = false,
  showGlobalFilter = false,
  globalFilterPlaceholder,
  showColumnVisibility = false,
  toolbar,
  enableColumnReorder = false,
  enableColumnResize = false,
  enableColumnPinning = false,
  enableColumnHiding = false,
  enableRowReorder = false,
  onRowReorder,
  enableRowPinning = false,
  pageSize,
  showPagination: showPaginationProp,
  statusContent = true,
  enableCellSelection: enableCellSelectionProp,
  enableCellSpanning: enableCellSpanningProp,
  getRowTone,
  getRowClassName,
  tableConfig,
}: StTableProps<Row, ExpandedContext>) => {
  const baseId = useId();
  const hasExpansion = Boolean(ExpandedComponent);
  const hasError = error != null && error !== false && error !== "";
  const {
    state: configState,
    initialState: configInitialState,
    ...configOptions
  } = tableConfig ?? {};
  const hasPageSize =
    pageSize != null && Number.isFinite(pageSize) && pageSize > 0;
  const showPagination =
    showPaginationProp ?? (pagination == null && hasPageSize);
  const manualSorting =
    configOptions.manualSorting ?? manualSortingProp ?? true;
  const manualFiltering =
    configOptions.manualFiltering ?? manualFilteringProp ?? true;
  const cellSelectionConfig =
    enableCellSelectionProp ?? configOptions.enableCellSelection ?? false;
  const cellSelectionEnabled = cellSelectionConfig !== false;
  const cellSpanningEnabled =
    (enableCellSpanningProp ?? configOptions.enableCellSpanning ?? false) &&
    !virtualized;
  const pageSizeDefault =
    pagination || !hasPageSize ? Number.POSITIVE_INFINITY : pageSize;

  const table = useStTable({
    ...configOptions,
    columns,
    data,
    getRowId: (row) => String(getRowId(row)),
    manualSorting,
    manualFiltering,
    autoResetAll: configOptions.autoResetAll ?? false,
    autoResetExpanded: configOptions.autoResetExpanded ?? false,
    autoResetSorting: configOptions.autoResetSorting ?? false,
    enableRowSelection:
      selectionMode != null
        ? (configOptions.enableRowSelection ?? true)
        : false,
    enableMultiRowSelection:
      selectionMode === "single"
        ? false
        : (configOptions.enableMultiRowSelection ?? true),
    enableCellSelection: cellSelectionConfig,
    enableCellSpanning: cellSpanningEnabled,
    getRowCanExpand: hasExpansion
      ? getRowCanExpand
        ? (row) => getRowCanExpand(row.original)
        : (configOptions.getRowCanExpand ?? (() => true))
      : () => false,
    initialState: {
      ...(configInitialState ?? {}),
      pagination: {
        pageIndex: 0,
        pageSize: pageSizeDefault,
        ...configInitialState?.pagination,
      },
    },
    state: {
      ...(sorting !== undefined ? { sorting } : {}),
      ...(columnFilters !== undefined ? { columnFilters } : {}),
      ...(expandedProp !== undefined ? { expanded: expandedProp } : {}),
      ...(rowSelection !== undefined ? { rowSelection } : {}),
      ...(globalFilter !== undefined ? { globalFilter } : {}),
      ...configState,
    },
    ...(onSortingChange ? { onSortingChange } : {}),
    ...(onColumnFiltersChange ? { onColumnFiltersChange } : {}),
    ...(onExpandedChange ? { onExpandedChange } : {}),
    ...(onRowSelectionChange ? { onRowSelectionChange } : {}),
    ...(onGlobalFilterChange ? { onGlobalFilterChange } : {}),
  });

  const isLoadingMore = pagination?.isLoadingMore ?? false;
  const renderLoader = (spinnerClassName: string, squaresSize: "sm" | "md") => {
    if (isSquaresLoader(loader)) {
      return <StLoaderSquares variant={loader} size={squaresSize} />;
    }
    if (loader === "spinner") {
      return (
        <Spinner className={spinnerClassName} aria-label="Carregando" />
      );
    }
    return loader;
  };
  const showFilters =
    showFiltersProp ??
    (configOptions.enableFilters !== false &&
      configOptions.enableColumnFilters !== false &&
      (manualFiltering ? Boolean(onColumnFiltersChange) : true));
  const showGlobalFilterEnabled =
    showGlobalFilter &&
    configOptions.enableFilters !== false &&
    configOptions.enableGlobalFilter !== false;

  const rowModel = table.getRowModel();
  const centerRows = table.getCenterRows();
  const topRows = table.getTopRows();
  const bottomRows = table.getBottomRows();

  const buildEntries = useCallback(
    (rows: readonly TanStackRow<StTableFeatures, Row>[]): Entry<Row>[] => {
      const list: Entry<Row>[] = [];
      for (const row of rows) {
        const isExpanded = row.getCanExpand() && row.getIsExpanded();
        list.push({ key: `${row.id}:row`, type: "row", row, isExpanded });
        if (hasExpansion && isExpanded) {
          list.push({
            key: `${row.id}:expanded`,
            type: "expanded",
            row,
            isExpanded,
          });
        }
      }
      return list;
    },
    [hasExpansion],
  );

  const entries = useMemo(
    () => buildEntries(centerRows),
    [buildEntries, centerRows],
  );
  const topEntries = useMemo(
    () => buildEntries(topRows),
    [buildEntries, topRows],
  );
  const bottomEntries = useMemo(
    () => buildEntries(bottomRows),
    [buildEntries, bottomRows],
  );

  const headerGroups = table.getHeaderGroups();
  /** Linhas do `<thead>` (grupos + linha de filtros), para `aria-rowindex`. */
  const headerRowCount = headerGroups.length + (showFilters ? 1 : 0);
  const leafColumns = [
    ...table.getStartVisibleLeafColumns(),
    ...table.getCenterVisibleLeafColumns(),
    ...table.getEndVisibleLeafColumns(),
  ];
  const leafHeaders = headerGroups[headerGroups.length - 1]?.headers ?? [];
  const hasColumnGroups = table
    .getAllColumns()
    .some((column) => column.columns.length > 0);
  const canReorderColumns = enableColumnReorder && !hasColumnGroups;
  const canPinColumns =
    enableColumnPinning &&
    !hasColumnGroups &&
    configOptions.enableColumnPinning !== false;
  const canResizeColumns =
    enableColumnResize &&
    !hasColumnGroups &&
    configOptions.enableColumnResizing !== false;
  const canHideColumns =
    enableColumnHiding && configOptions.enableHiding !== false;
  const canRowDrag = enableRowReorder && Boolean(onRowReorder) && !virtualized;
  const canRowPin =
    enableRowPinning &&
    configOptions.enableRowPinning !== false &&
    !virtualized;
  const canRowActions = canRowDrag || canRowPin || Boolean(rowActions);
  const hasUtility =
    hasExpansion ||
    selectionMode != null ||
    canRowDrag ||
    canRowPin ||
    canRowActions;
  const utilityChildren =
    (hasExpansion ? 1 : 0) +
    (selectionMode != null ? 1 : 0) +
    (canRowDrag ? 1 : 0) +
    (canRowActions ? 1 : 0);
  const utilityWidth = hasUtility
    ? Math.max(
        40,
        12 +
          (hasExpansion ? 24 : 0) +
          (selectionMode != null ? 14 : 0) +
          (canRowDrag ? 24 : 0) +
          (canRowActions ? 24 : 0) +
          Math.max(0, utilityChildren - 1) * 6,
      )
    : 0;
  const layoutSizing =
    canResizeColumns ||
    table.getIsSomeColumnsPinned() ||
    Object.keys(table.state.columnSizing).length > 0;
  const columnSpan = leafColumns.length + (hasUtility ? 1 : 0);
  const displayTotal =
    totalCount ?? table.getPrePaginatedRowModel().rows.length;
  const resolvedStatusContent: ReactNode =
    statusContent === true ? (
      <span>
        Total de registros:{" "}
        <strong className="font-mono text-card-foreground">
          {formatTotal(displayTotal)}
        </strong>
      </span>
    ) : statusContent === false ? null : typeof statusContent === "function" ? (
      statusContent({
        total: displayTotal,
        rows: table.getPrePaginatedRowModel().rows.map((row) => row.original),
        table,
      })
    ) : (
      statusContent
    );
  const hasStatusContent =
    resolvedStatusContent != null &&
    resolvedStatusContent !== false &&
    resolvedStatusContent !== true &&
    resolvedStatusContent !== "";
  const { pageSize: currentPageSize } = table.state.pagination;
  const paginationVisible =
    showPagination &&
    Number.isFinite(currentPageSize) &&
    table.getPageCount() > 1;
  const showStatusBar = hasStatusContent || paginationVisible;
  const showFooter =
    rowModel.rows.length > 0 &&
    leafColumns.some(
      (column) => column.columnDef.meta?.sum || column.columnDef.footer,
    );
  const fallbackFooterIndex = leafHeaders.findIndex(
    (header) => header.column.accessorFn != null,
  );
  const centerColumnIds = table
    .getCenterVisibleLeafColumns()
    .map((column) => column.id);
  const fullLeafColumnIds = table
    .getAllLeafColumns()
    .map((column) => column.id);
  const centerRowIds = canRowDrag
    ? entries
        .filter((entry) => entry.type === "row")
        .map((entry) => entry.row.id)
    : [];
  const centerRowNeighbors = useMemo(() => {
    const neighbors = new Map<string, { previous?: string; next?: string }>();
    if (!canRowDrag) return neighbors;

    for (let index = 0; index < centerRows.length; index++) {
      neighbors.set(centerRows[index].id, {
        previous: centerRows[index - 1]?.id,
        next: centerRows[index + 1]?.id,
      });
    }
    return neighbors;
  }, [canRowDrag, centerRows]);
  const columnsKey = leafColumns
    .map(
      (column) =>
        `${column.id}:${column.getSize()}:${column.getIsPinned() || "center"}`,
    )
    .join("|");
  const cellSelectionStateKey = cellSelectionEnabled
    ? JSON.stringify(table.state.cellSelection)
    : "";
  const cellSelectionBounds = useMemo(
    () => (cellSelectionEnabled ? table.getCellSelectionBounds() : []),
    // `table` é estável: o estado serializado é quem invalida o memo.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [cellSelectionEnabled, cellSelectionStateKey, table],
  );
  const tableWidth = table.getTotalSize() + utilityWidth;
  const isResizingColumn = Boolean(table.state.columnResizing.isResizingColumn);

  const resolveRowLabel = useCallback(
    (row: TanStackRow<StTableFeatures, Row>) =>
      getRowLabel?.(row.original) ?? getDefaultRowLabel(row),
    [getRowLabel],
  );
  const getDetailId = useCallback(
    (rowId: string) => `${baseId}-detalhes-${toDomIdFragment(rowId)}`,
    [baseId],
  );

  /** Nome legível de um item arrastável (coluna ou linha) para anúncios. */
  const describeDragItem = (id: UniqueIdentifier | undefined) => {
    if (id == null) return "item";
    const raw = String(id);
    const plainId = stripDragId(raw);
    if (raw.startsWith(COLUMN_DRAG_PREFIX)) {
      const column = table.getColumn(plainId);
      return `coluna ${column ? getColumnLabel(column) : plainId}`;
    }
    const row = table.getRowModel().rowsById[plainId];
    return `linha ${row ? resolveRowLabel(row) : plainId}`;
  };
  const dndAnnouncements: Announcements = {
    onDragStart: ({ active }) =>
      `Pegou a ${describeDragItem(active.id)}. Use as setas para mover, Espaço ou Enter para soltar e Esc para cancelar.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${capitalize(describeDragItem(active.id))} está sobre a ${describeDragItem(over.id)}.`
        : `${capitalize(describeDragItem(active.id))} não está sobre uma posição válida.`,
    onDragEnd: ({ active, over }) =>
      over
        ? `${capitalize(describeDragItem(active.id))} foi solta sobre a ${describeDragItem(over.id)}.`
        : `${capitalize(describeDragItem(active.id))} foi solta.`,
    onDragCancel: ({ active }) =>
      `Movimento cancelado. A ${describeDragItem(active.id)} voltou à posição original.`,
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: tableKeyboardCoordinates,
    }),
  );

  const handleColumnDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (!event.over) return;
      const activeId = stripDragId(String(event.active.id));
      const overId = stripDragId(String(event.over.id));
      if (activeId === overId) return;
      const next = reorderColumnIds(
        fullLeafColumnIds,
        centerColumnIds,
        activeId,
        overId,
      );
      if (next !== fullLeafColumnIds) table.setColumnOrder(next);
    },
    [centerColumnIds, fullLeafColumnIds, table],
  );

  const handleMoveColumn = useCallback(
    (columnId: string, offset: number) => {
      const next = moveColumnIds(
        fullLeafColumnIds,
        centerColumnIds,
        columnId,
        offset,
      );
      if (next !== fullLeafColumnIds) table.setColumnOrder(next);
    },
    [centerColumnIds, fullLeafColumnIds, table],
  );

  const handleRowDragEnd = useCallback(
    (event: DragEndEvent) => {
      if (!event.over || !onRowReorder) return;
      const activeId = stripDragId(String(event.active.id));
      const overId = stripDragId(String(event.over.id));
      if (activeId === overId) return;
      const ids = centerRows.map((row) => row.id);
      const from = ids.indexOf(activeId);
      const to = ids.indexOf(overId);
      if (from < 0 || to < 0) return;
      onRowReorder({
        activeId,
        overId,
        position: from < to ? "after" : "before",
      });
    },
    [centerRows, onRowReorder],
  );

  const handleTableDragEnd = useCallback(
    (event: DragEndEvent) => {
      const activeId = String(event.active.id);
      if (activeId.startsWith(COLUMN_DRAG_PREFIX)) {
        handleColumnDragEnd(event);
      } else if (activeId.startsWith(ROW_DRAG_PREFIX)) {
        handleRowDragEnd(event);
      }
    },
    [handleColumnDragEnd, handleRowDragEnd],
  );

  const toggleExpansion = useCallback(
    (row: TanStackRow<StTableFeatures, Row>) => {
      row.toggleExpanded();
    },
    [],
  );

  const toggleRowSelected = useCallback(
    (row: TanStackRow<StTableFeatures, Row>) => {
      if (!row.getCanSelect()) return;
      if (selectionMode === "single") {
        table.setRowSelection(() =>
          row.getIsSelected() ? {} : { [row.id]: true },
        );
      } else {
        row.toggleSelected();
      }
    },
    [selectionMode, table],
  );

  const handleRowClick = useCallback(
    (
      row: TanStackRow<StTableFeatures, Row>,
      event: React.MouseEvent<HTMLTableRowElement>,
    ) => {
      void event;
      if (selectOnRowClick && selectionMode) toggleRowSelected(row);
      onRowClick?.(row.original);
    },
    [onRowClick, selectOnRowClick, selectionMode, toggleRowSelected],
  );

  const handleRowDoubleClick = useCallback(
    (
      row: TanStackRow<StTableFeatures, Row>,
      event: React.MouseEvent<HTMLTableRowElement>,
    ) => {
      void event;
      onRowDoubleClick?.(row.original);
    },
    [onRowDoubleClick],
  );

  const rowClickEnabled =
    Boolean(onRowClick) || (selectOnRowClick && selectionMode != null);

  const rowDoubleClickEnabled = Boolean(onRowDoubleClick);

  const {
    containerRef: scrollContainerRef,
    virtualizer: rowVirtualizer,
    virtualRows,
    topSpacer,
    bottomSpacer,
    available,
    activationRevision,
  } = useTableViewport(entries, virtualized, estimateRowHeight, overscan);

  const lastPinnedResizeRef = useRef<string | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [footerSpacerHeight, setFooterSpacerHeight] = useState(0);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    const tableElement = tableRef.current;
    if (!container || !tableElement) return;

    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      if (!showFooter) {
        setFooterSpacerHeight((current) => (current === 0 ? current : 0));
        return;
      }

      const spacer = tableElement.querySelector<HTMLElement>(
        "[data-footer-spacer]",
      );
      const spacerHeight = spacer?.getBoundingClientRect().height ?? 0;
      const contentHeight =
        tableElement.getBoundingClientRect().height - spacerHeight;
      if (contentHeight <= 0) return;

      const nextHeight = Math.max(
        0,
        Math.floor(container.clientHeight - contentHeight),
      );
      setFooterSpacerHeight((current) =>
        current === nextHeight ? current : nextHeight,
      );
    };
    const scheduleUpdate = () => {
      if (frame === undefined) frame = requestAnimationFrame(update);
    };
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(container);
    observer.observe(tableElement);
    update();

    return () => {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [scrollContainerRef, showFooter]);

  useLayoutEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || container.clientWidth <= 0) return;

    const activeResizeId = table.state.columnResizing.isResizingColumn;
    const resizingColumnId =
      typeof activeResizeId === "string" ? activeResizeId : null;
    if (resizingColumnId) {
      const resizingColumn = table.getColumn(resizingColumnId);
      if (resizingColumn?.getIsPinned() !== false) {
        lastPinnedResizeRef.current = resizingColumnId;
      }
    }

    const columnId = resizingColumnId ?? lastPinnedResizeRef.current;
    if (!columnId) return;

    const column = table.getColumn(columnId);
    if (!column || column.getIsPinned() === false) {
      lastPinnedResizeRef.current = null;
      return;
    }

    const minSize = column.columnDef.minSize ?? 20;
    const columnMaxSize = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER;
    const currentSize = Math.min(
      Math.max(
        minSize,
        table.state.columnSizing[columnId] ?? column.columnDef.size ?? 150,
      ),
      columnMaxSize,
    );

    const pinnedColumns = [
      ...table.getStartVisibleLeafColumns(),
      ...table.getEndVisibleLeafColumns(),
    ];
    const otherPinnedWidth = pinnedColumns.reduce(
      (total, pinnedColumn) =>
        pinnedColumn.id === columnId ? total : total + pinnedColumn.getSize(),
      0,
    );
    const maxAllowedSize =
      container.clientWidth -
      utilityWidth -
      MIN_UNPINNED_VISIBLE_WIDTH -
      otherPinnedWidth;
    const nextSize = Math.max(minSize, Math.min(currentSize, maxAllowedSize));

    if (nextSize < currentSize) {
      table.setColumnSizing((current) => ({
        ...current,
        [columnId]: nextSize,
      }));
      return;
    }

    if (!resizingColumnId) lastPinnedResizeRef.current = null;
  }, [
    scrollContainerRef,
    table,
    table.state.columnResizing.isResizingColumn,
    table.state.columnSizing,
    utilityWidth,
  ]);

  // Aplica `pageSize` (prop) só quando a PROP muda: comparar com o estado
  // desfaria a escolha do usuário no seletor "Linhas por página".
  const lastPageSizePropRef = useRef(pageSize);
  useEffect(() => {
    if (lastPageSizePropRef.current === pageSize) return;
    lastPageSizePropRef.current = pageSize;
    if (pagination || !hasPageSize) return;
    table.setPageSize(pageSize);
  }, [hasPageSize, pageSize, pagination, table]);

  // `autoResetAll: false` desliga o reset automático da página: ao filtrar,
  // volta para a primeira página; se a página atual deixar de existir
  // (dados removidos), ajusta para a última disponível.
  const filterScope = JSON.stringify([
    table.state.columnFilters,
    table.state.globalFilter ?? null,
  ]);
  const previousFilterScope = useRef(filterScope);
  const pageCount = table.getPageCount();
  const currentPageIndex = table.state.pagination.pageIndex;
  useEffect(() => {
    if (previousFilterScope.current !== filterScope) {
      previousFilterScope.current = filterScope;
      if (currentPageIndex !== 0) table.setPageIndex(0);
      return;
    }
    if (pageCount > 0 && currentPageIndex > pageCount - 1) {
      table.setPageIndex(pageCount - 1);
    }
  }, [currentPageIndex, filterScope, pageCount, table]);

  const scope = JSON.stringify([
    table.state.columnFilters,
    table.state.sorting,
    table.state.globalFilter,
  ]);
  const canRequest = useCallback(
    () => available && hasTableLayout(scrollContainerRef.current),
    [available, scrollContainerRef],
  );
  const page = useTablePagination({
    pagination,
    dataLength: rowModel.rows.length,
    loading,
    canRequest,
    resetKey: `${scope}:${activationRevision}`,
  });
  const requestLoadMore = page.request;

  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!canRequest() || !container) return;
    const distanceToEnd =
      container.scrollHeight - container.scrollTop - container.clientHeight;
    if (distanceToEnd <= (pagination?.threshold ?? 320)) requestLoadMore();
  }, [canRequest, pagination?.threshold, requestLoadMore, scrollContainerRef]);

  useEffect(() => {
    if (!canRequest()) return;
    const frame = requestAnimationFrame(() => {
      const container = scrollContainerRef.current;
      if (
        hasTableLayout(container) &&
        container.scrollHeight <= container.clientHeight + 1
      )
        requestLoadMore();
    });
    return () => cancelAnimationFrame(frame);
  }, [
    canRequest,
    data,
    height,
    requestLoadMore,
    scrollContainerRef,
    page.revision,
  ]);

  const renderDataRow = useCallback(
    (entry: Entry<Row>, measure = false, virtualIndex?: number) => {
      const row = entry.row;
      const rowLabel = resolveRowLabel(row);
      const tone = getRowTone?.(row.original, row.index);
      const rowClassName = cn(
        tone ? ROW_TONE_CLASSES[tone] : undefined,
        getRowClassName?.(row.original, row.index),
      );
      const rowPinned = row.getIsPinned() !== false;
      const selected =
        (selectionMode != null && row.getIsSelected()) ||
        (selectedRowId != null && String(selectedRowId) === row.id);
      const displayIndex = row.getDisplayIndex();
      const cellSelectionKey =
        cellSelectionEnabled &&
        cellSelectionBounds.some(
          (bounds) =>
            displayIndex >= bounds.minRowIndex &&
            displayIndex <= bounds.maxRowIndex,
        )
          ? cellSelectionStateKey
          : "";
      const neighbors = centerRowNeighbors.get(row.id);
      const common = {
        entry,
        virtualIndex: measure ? virtualIndex : undefined,
        hasUtility,
        utilityWidth,
        hasExpansion,
        onToggleExpanded: toggleExpansion,
        onToggleSelected: selectionMode ? toggleRowSelected : undefined,
        selectionMode,
        onRowClick: rowClickEnabled ? handleRowClick : undefined,
        onRowDoubleClick: rowDoubleClickEnabled
          ? handleRowDoubleClick
          : undefined,
        canReorderRows: canRowDrag && !rowPinned,
        canPinRows: canRowPin,
        previousRowId: neighbors?.previous,
        nextRowId: neighbors?.next,
        onRowReorder: canRowDrag ? onRowReorder : undefined,
        rowClassName: rowClassName || undefined,
        selected,
        rowPinned,
        cellSelectionEnabled,
        cellSpanningEnabled,
        layoutSizing,
        columnsKey,
        cellSelectionKey,
        rowLabel,
        detailId: hasExpansion ? getDetailId(row.id) : undefined,
        ariaRowIndex:
          measure && virtualIndex != null
            ? headerRowCount + topEntries.length + virtualIndex + 1
            : undefined,
        rowActions: rowActions?.(row.original),
      };

      if (measure) {
        return (
          <DataRow
            key={entry.key}
            {...common}
            rowRef={rowVirtualizer.measureElement}
          />
        );
      }
      if (!canRowDrag || rowPinned) {
        return <DataRow key={entry.key} {...common} />;
      }
      return (
        <SortableDataRow
          key={entry.key}
          {...common}
          enableRowReorder={canRowDrag}
        />
      );
    },
    [
      canRowDrag,
      canRowPin,
      centerRowNeighbors,
      columnsKey,
      cellSelectionBounds,
      cellSelectionEnabled,
      cellSelectionStateKey,
      cellSpanningEnabled,
      getDetailId,
      getRowClassName,
      getRowTone,
      handleRowClick,
      headerRowCount,
      resolveRowLabel,
      rowActions,
      topEntries.length,
      handleRowDoubleClick,
      hasExpansion,
      hasUtility,
      layoutSizing,
      onRowReorder,
      rowClickEnabled,
      rowDoubleClickEnabled,
      rowVirtualizer.measureElement,
      selectedRowId,
      selectionMode,
      toggleExpansion,
      toggleRowSelected,
      utilityWidth,
    ],
  );

  const renderDetailRow = useCallback(
    (entry: Entry<Row>, measure = false, virtualIndex?: number) => {
      if (!ExpandedComponent) return null;

      return (
        <TableRow
          key={entry.key}
          data-index={measure ? virtualIndex : undefined}
          aria-rowindex={
            measure && virtualIndex != null
              ? headerRowCount + topEntries.length + virtualIndex + 1
              : undefined
          }
          ref={measure ? rowVirtualizer.measureElement : undefined}
          className="border-border bg-card hover:bg-card!"
        >
          <TableCell
            colSpan={columnSpan}
            style={{ maxWidth: 1 }}
            className="border-b border-border p-0"
          >
            <div
              id={getDetailId(entry.row.id)}
              role="region"
              aria-label={`Detalhes da linha ${resolveRowLabel(entry.row)}`}
              className="max-h-[30vh] overflow-x-auto overflow-y-auto bg-card p-3 text-card-foreground"
            >
              <ExpandedComponent
                row={entry.row.original}
                rowId={getRowId(entry.row.original)}
                collapse={() => entry.row.toggleExpanded(false)}
                context={expandedContext}
              />
            </div>
          </TableCell>
        </TableRow>
      );
    },
    [
      ExpandedComponent,
      columnSpan,
      expandedContext,
      getDetailId,
      getRowId,
      headerRowCount,
      resolveRowLabel,
      rowVirtualizer.measureElement,
      topEntries.length,
    ],
  );

  const renderEntry = useCallback(
    (entry: Entry<Row>, measure = false, virtualIndex?: number) =>
      entry.type === "row"
        ? renderDataRow(entry, measure, virtualIndex)
        : renderDetailRow(entry, measure, virtualIndex),
    [renderDataRow, renderDetailRow],
  );

  const selectedCount =
    selectionMode != null ? Object.keys(table.state.rowSelection).length : 0;
  const pageCountForAnnouncement = table.getPageCount();
  const announcement = !announceChanges
    ? ""
    : loading && rowModel.rows.length === 0
      ? "Carregando registros…"
      : hasError
        ? ""
        : [
            loading ? "Atualizando registros…" : null,
            displayTotal === 0
              ? "Nenhum registro encontrado"
              : plural(displayTotal, "registro", "registros"),
            paginationVisible
              ? `página ${table.state.pagination.pageIndex + 1} de ${pageCountForAnnouncement}`
              : null,
            selectionMode != null && selectedCount > 0
              ? plural(selectedCount, "linha selecionada", "linhas selecionadas")
              : null,
            isLoadingMore ? "carregando mais registros…" : null,
          ]
            .filter(Boolean)
            .join(", ") + ".";

  const tableContent = (
    <>
      {showGlobalFilterEnabled || showColumnVisibility || toolbar ? (
        <StTableToolbar
          table={table}
          showGlobalFilter={showGlobalFilterEnabled}
          globalFilterPlaceholder={globalFilterPlaceholder}
          showColumnVisibility={showColumnVisibility}
          toolbar={toolbar}
          filterDebounceMs={filterDebounceMs}
        />
      ) : null}

      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        data-resizing={isResizingColumn || undefined}
        className={cn(
          "min-h-0 flex-1 overflow-auto bg-card",
          isResizingColumn &&
            "cursor-col-resize select-none [&_*]:cursor-col-resize!",
        )}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={tableCollisionDetection}
          modifiers={[tableDragModifier]}
          onDragEnd={handleTableDragEnd}
          accessibility={{
            announcements: dndAnnouncements,
            screenReaderInstructions: DND_INSTRUCTIONS,
          }}
        >
          <table
            ref={tableRef}
            data-slot="table"
            role={cellSelectionEnabled ? "grid" : undefined}
            aria-multiselectable={cellSelectionEnabled || undefined}
            aria-busy={loading || isLoadingMore || undefined}
            aria-rowcount={
              virtualized
                ? headerRowCount +
                  topEntries.length +
                  entries.length +
                  bottomEntries.length
                : undefined
            }
            style={
              layoutSizing
                ? {
                    tableLayout: "fixed",
                    width: tableWidth,
                    minWidth: tableWidth,
                  }
                : undefined
            }
            className={cn(
              "caption-bottom border-collapse bg-card text-[13px]",
              !layoutSizing && "w-full min-w-full",
            )}
          >
            <TableCaption
              className={cn(
                showCaption
                  ? "mt-0 px-4 py-2 text-left text-xs"
                  : "sr-only",
              )}
            >
              {caption}
            </TableCaption>
            <TableHeader className="sticky top-0 z-20 bg-card">
              <SortableContext
                items={centerColumnIds.map(getColumnDragId)}
                strategy={horizontalListSortingStrategy}
              >
                {headerGroups.map((headerGroup, groupIndex) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-b-0! bg-card hover:bg-card! dark:bg-muted dark:hover:bg-muted!"
                  >
                    {hasUtility && groupIndex === 0 ? (
                      <TableHead
                        rowSpan={headerGroups.length}
                        style={{
                          width: utilityWidth,
                          minWidth: utilityWidth,
                          maxWidth: utilityWidth,
                        }}
                        className="sticky left-0 z-[14] h-8.5 border-b-0! bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] px-2 shadow-[0_1px_0_--theme(--color-border)] dark:bg-muted"
                      >
                        <span className="sr-only">
                          {selectionMode != null
                            ? "Seleção"
                            : hasExpansion
                              ? "Detalhes"
                              : "Ações"}
                        </span>
                        {selectionMode === "multi" ? (
                          <input
                            type="checkbox"
                            className="size-3.5 accent-primary"
                            aria-label={
                              paginationVisible
                                ? "Selecionar todas as linhas da página"
                                : "Selecionar todas as linhas"
                            }
                            checked={table.getIsAllPageRowsSelected()}
                            ref={(element) => {
                              if (element) {
                                element.indeterminate =
                                  !table.getIsAllPageRowsSelected() &&
                                  table.getIsSomePageRowsSelected();
                              }
                            }}
                            onChange={table.getToggleAllPageRowsSelectedHandler()}
                          />
                        ) : null}
                      </TableHead>
                    ) : null}
                    {headerGroup.headers.map((header) => {
                      if (header.rowSpan === 0) return null;
                      const isLeaf = header.column.columns.length === 0;

                      if (isLeaf) {
                        return (
                          <SortableLeafHeader
                            key={header.id}
                            header={header}
                            table={table}
                            canReorderColumns={canReorderColumns}
                            canResizeColumns={canResizeColumns}
                            canPinColumns={canPinColumns}
                            canHideColumns={canHideColumns}
                            layoutSizing={layoutSizing}
                            utilityWidth={utilityWidth}
                            onMoveColumn={handleMoveColumn}
                          />
                        );
                      }

                      const meta = header.column.columnDef.meta;
                      return (
                        <TableHead
                          key={header.id}
                          scope="colgroup"
                          colSpan={header.colSpan}
                          rowSpan={
                            header.rowSpan > 1 ? header.rowSpan : undefined
                          }
                          style={{ width: meta?.width, textAlign: meta?.align }}
                          className="h-8.5 border-b-0! bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] px-2.5 py-2 font-semibold tracking-[0.04em] text-muted-foreground shadow-[0_1px_0_--theme(--color-border)] dark:bg-muted"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </SortableContext>

              {showFilters ? (
                <TableRow
                  data-slot="st-table-filters"
                  className="border-b-0! bg-card hover:bg-card!"
                >
                  {hasUtility ? (
                    <TableCell
                      style={{
                        width: utilityWidth,
                        minWidth: utilityWidth,
                        maxWidth: utilityWidth,
                      }}
                      className="sticky left-0 z-[13] border-b-0! bg-card px-2 shadow-[0_1px_0_--theme(--color-border)]"
                    />
                  ) : null}
                  {leafColumns.map((column) => {
                    const meta = column.columnDef.meta;
                    const FilterComponent = meta?.filter as
                      ComponentType<StTableCustomFilterProps> | undefined;

                    return (
                      <TableCell
                        key={column.id}
                        data-column-id={column.id}
                        style={{
                          ...getColumnPinStyle(column, utilityWidth),
                          ...getColumnSizeStyle(column, layoutSizing),
                          ...(layoutSizing ? {} : { width: meta?.width }),
                          textAlign: meta?.align,
                        }}
                        className={cn(
                          "h-auto border-b-0! bg-card px-2 py-1.5 text-left font-normal shadow-[0_1px_0_--theme(--color-border)]",
                          layoutSizing && "overflow-hidden",
                        )}
                      >
                        {meta?.filterable === false ||
                        !column.getCanFilter() ? null : FilterComponent ? (
                          <FilterComponent
                            columnId={column.id}
                            filterValue={column.getFilterValue()}
                            setFilterValue={(value) =>
                              column.setFilterValue(value)
                            }
                          />
                        ) : (
                          <TableTextFilter
                            value={String(column.getFilterValue() ?? "")}
                            onCommit={(value) =>
                              column.setFilterValue(
                                value === "" ? undefined : value,
                              )
                            }
                            debounceMs={filterDebounceMs}
                            aria-label={`Filtrar coluna ${getColumnLabel(column)}`}
                            placeholder={meta?.filterPlaceholder}
                            className="rounded-md border-border bg-background px-2 text-[12.5px] text-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                          />
                        )}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ) : null}
            </TableHeader>

            <SortableContext
              items={centerRowIds.map(getRowDragId)}
              strategy={verticalListSortingStrategy}
            >
              <TableBody className="bg-card">
                {hasError ? (
                  <TableRow className="bg-card hover:bg-card!">
                    <TableCell
                      colSpan={columnSpan}
                      className="py-6 text-center whitespace-normal"
                    >
                      <div
                        role="alert"
                        data-slot="st-table-error"
                        className="flex flex-col items-center justify-center gap-2 text-destructive"
                      >
                        {error}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : null}

                {!hasError ? topEntries.map((entry) => renderEntry(entry)) : null}

                {virtualized && topSpacer > 0 ? (
                  <TableRow
                    aria-hidden="true"
                    className="border-0 hover:bg-transparent!"
                  >
                    <TableCell
                      colSpan={columnSpan}
                      className="p-0"
                      style={{ height: topSpacer }}
                    />
                  </TableRow>
                ) : null}

                {hasError
                  ? null
                  : virtualized
                  ? virtualRows.map((virtualRow) => {
                      const entry = entries[virtualRow.index];
                      if (!entry) return null;
                      return renderEntry(entry, true, virtualRow.index);
                    })
                  : entries.map((entry) => renderEntry(entry))}

                {virtualized && bottomSpacer > 0 ? (
                  <TableRow
                    aria-hidden="true"
                    className="border-0 hover:bg-transparent!"
                  >
                    <TableCell
                      colSpan={columnSpan}
                      className="p-0"
                      style={{ height: bottomSpacer }}
                    />
                  </TableRow>
                ) : null}

                {!hasError
                  ? bottomEntries.map((entry) => renderEntry(entry))
                  : null}

                {!hasError && loading && rowModel.rows.length === 0 ? (
                  <TableRow className="bg-card hover:bg-card!">
                    <TableCell colSpan={columnSpan} className="py-6">
                      <div className="flex items-center justify-center">
                        {renderLoader("h-7 w-7", "md")}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : null}

                {!hasError && !loading && rowModel.rows.length === 0 ? (
                  <TableRow className="bg-card hover:bg-card!">
                    <TableCell
                      colSpan={columnSpan}
                      data-slot="st-table-empty"
                      className="py-6 text-center whitespace-normal text-muted-foreground"
                    >
                      {emptyMessage}
                    </TableCell>
                  </TableRow>
                ) : null}

                {!hasError && isLoadingMore ? (
                  <TableRow className="bg-card hover:bg-card!">
                    <TableCell colSpan={columnSpan} className="py-4">
                      <div className="flex items-center justify-center">
                        {renderLoader("h-6 w-6", "sm")}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : null}

                {showFooter && footerSpacerHeight > 0 ? (
                  <TableRow
                    aria-hidden="true"
                    data-footer-spacer
                    style={{ height: footerSpacerHeight }}
                    className="border-0 bg-card hover:bg-card!"
                  >
                    <TableCell
                      colSpan={columnSpan}
                      style={{ height: footerSpacerHeight }}
                      className="border-0 p-0"
                    />
                  </TableRow>
                ) : null}
              </TableBody>
            </SortableContext>

            {showFooter ? (
              <TableFooter className="sticky bottom-0 z-20 bg-card dark:bg-muted">
                <TableRow className="border-0 bg-card">
                  {hasUtility ? (
                    <TableCell
                      style={{
                        width: utilityWidth,
                        minWidth: utilityWidth,
                        maxWidth: utilityWidth,
                      }}
                      className="sticky left-0 z-[13] bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] px-2 shadow-[0_-1px_0_--theme(--color-border)] dark:bg-muted"
                    />
                  ) : null}
                  {leafHeaders.map((footer, footerIndex) => {
                    const footerDef = footer.column.columnDef;
                    const content = footerDef.footer
                      ? flexRender(footerDef.footer, footer.getContext())
                      : footerDef.meta?.sum
                        ? renderAutoSumFooter(table, footer.column)
                        : footerIndex === fallbackFooterIndex
                          ? "Total"
                          : null;

                    return (
                      <TableCell
                        key={footer.id}
                        style={{
                          ...getColumnPinStyle(footer.column, utilityWidth),
                          ...getColumnSizeStyle(footer.column, layoutSizing),
                          ...(layoutSizing
                            ? {}
                            : { width: footerDef.meta?.width }),
                          textAlign: footerDef.meta?.align,
                        }}
                        className={cn(
                          "bg-[color-mix(in_oklab,--theme(--color-primary)_10%,--theme(--color-card))] px-2.5 py-2 font-bold shadow-[0_-1px_0_--theme(--color-border)] dark:bg-muted",
                          footerDef.meta?.numeric && "font-mono tabular-nums",
                        )}
                      >
                        {content}
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableFooter>
            ) : null}
          </table>
        </DndContext>
      </div>

      {showStatusBar ? (
        <div
          data-slot="st-table-status"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-2 text-[12.5px] text-muted-foreground dark:bg-muted"
        >
          {hasStatusContent ? (
            <div className="min-w-0">{resolvedStatusContent}</div>
          ) : (
            <span aria-hidden="true" />
          )}
          <StTablePagination
            table={table}
            show={showPagination}
            pageSizeOptions={pageSizeOptions}
          />
        </div>
      ) : null}
    </>
  );

  return (
    <div
      data-slot="st-table"
      className={cn("flex h-full min-h-0 flex-col bg-card", className)}
      style={height ? { height } : undefined}
    >
      {tableContent}
      {announceChanges ? (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
          data-slot="st-table-announcer"
        >
          {announcement}
        </div>
      ) : null}
    </div>
  );
};

const StTable = memo(StTableBase) as <
  Row extends RowData,
  ExpandedContext = undefined,
>(
  props: StTableProps<Row, ExpandedContext>,
) => ReturnType<typeof StTableBase>;

export { StTable };
