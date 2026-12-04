import { useMemo } from "react";
import {
  createColumnHelper,
  createTableHook,
  type ColumnDef,
  type ColumnHelper,
  type ColumnPinningState,
  type RowData,
  type TableOptions,
  type TableState,
} from "@tanstack/react-table";
import {
  stTableFeatures,
  type StTableColumnMeta,
  type StTableFeatures,
} from "./st-table-features";

const {
  useAppTable,
  useTableContext,
  useCellContext,
  useHeaderContext,
} = createTableHook({ features: stTableFeatures });

export {
  stTableFeatures,
  useCellContext as useStCellContext,
  useHeaderContext as useStHeaderContext,
  useTableContext as useStTableContext,
};
export type { StTableColumnMeta, StTableFeatures };

/**
 * Helper de colunas pré-tipado com as features do stUi.
 * (Plain helper — mesmo DX da doc oficial; o App helper só
 * compensa com componentes registrados, o que não usamos.)
 */
export function createStColumnHelper<Row extends RowData>() {
  return createColumnHelper<StTableFeatures, Row>();
}

export type StColumnHelper<Row extends RowData> = ColumnHelper<
  StTableFeatures,
  Row
>;

/**
 * `ColumnDef` usa `TValue` de forma contravariante: valores específicos
 * (ex.: `string`) não são atribuíveis a `unknown`. Por isso as APIs que
 * aceitam colunas heterogêneas precisam de `any` aqui.
 */
// oxlint-disable-next-line typescript/no-explicit-any
type StColumnValue = any;

/** Definição de coluna do StTable: ColumnDef nativo da v9. */
export type StTableColumnDef<
  Row extends RowData,
  TValue = StColumnValue,
> = ColumnDef<StTableFeatures, Row, TValue>;

/** Estado da tabela (para props controladas). */
export type StTableState = TableState<StTableFeatures>;

export type UseStTableOptions<Row extends RowData> = Omit<
  TableOptions<StTableFeatures, Row>,
  "features"
>;

type PinnableColumnNode<Row extends RowData> = {
  id?: string;
  accessorKey?: string;
  columns?: ColumnDef<StTableFeatures, Row, StColumnValue>[];
  meta?: StTableColumnMeta;
};

function normalizePinned(
  pinned: StTableColumnMeta["pinned"],
): "start" | "end" | undefined {
  if (pinned === "start" || pinned === "left") return "start";
  if (pinned === "end" || pinned === "right") return "end";
  return undefined;
}

/**
 * Deriva o estado inicial de pinning a partir de `meta.pinned` das colunas.
 * Estado explícito em `initialState.columnPinning` tem precedência.
 */
function getInitialColumnPinning<Row extends RowData>(
  columns: readonly ColumnDef<StTableFeatures, Row, StColumnValue>[],
  explicit?: ColumnPinningState,
): ColumnPinningState | undefined {
  const start: string[] = [];
  const end: string[] = [];

  const visit = (
    nodes: readonly ColumnDef<StTableFeatures, Row, StColumnValue>[],
    inherited?: "start" | "end",
  ) => {
    for (const column of nodes) {
      const node = column as unknown as PinnableColumnNode<Row>;
      const pinned = normalizePinned(node.meta?.pinned) ?? inherited;
      if (node.columns) {
        visit(node.columns, pinned);
        continue;
      }
      const id = node.id ?? node.accessorKey;
      if (!id || !pinned) continue;
      if (pinned === "start") start.push(id);
      else end.push(id);
    }
  };

  visit(columns);
  if (start.length === 0 && end.length === 0) return explicit;

  const nextStart = [...(explicit?.start ?? [])];
  const nextEnd = [...(explicit?.end ?? [])];
  const explicitIds = new Set([...nextStart, ...nextEnd]);
  for (const id of start) {
    if (!explicitIds.has(id)) {
      nextStart.push(id);
      explicitIds.add(id);
    }
  }
  for (const id of end) {
    if (!explicitIds.has(id)) {
      nextEnd.push(id);
      explicitIds.add(id);
    }
  }
  return { start: nextStart, end: nextEnd };
}

const parseColumnWidth = (width: unknown): number | undefined => {
  if (typeof width === "number" && Number.isFinite(width)) return width;
  if (typeof width !== "string") return undefined;
  const match = /^(\d+(?:\.\d+)?)px$/.exec(width.trim());
  return match ? Number(match[1]) : undefined;
};

/**
 * Normaliza as defs:
 * - coluna folha com `meta.sum` ganha `aggregationFn: "sum"`;
 * - `meta.width` numérico/`px` vira `size` quando não há `size` explícito
 *   (necessário para resize/pinning, sem alterar o layout atual).
 */
function withColumnDefaults<Row extends RowData>(
  columns: readonly ColumnDef<StTableFeatures, Row, StColumnValue>[],
): ColumnDef<StTableFeatures, Row, StColumnValue>[] {
  return columns.map((column) => {
    const node = column as unknown as {
      columns?: ColumnDef<StTableFeatures, Row, StColumnValue>[];
      meta?: StTableColumnMeta;
      aggregationFn?: unknown;
      filterFn?: unknown;
      size?: number;
    };
    if (node.columns) {
      return {
        ...column,
        columns: withColumnDefaults(node.columns),
      };
    }

    let next = column;
    if (node.meta?.sum === true && node.aggregationFn == null) {
      next = { ...next, aggregationFn: "sum" as const };
    }
    // Filtro de texto padrão (sem acento/caixa) quando a coluna não define
    // `filterFn` nem um filtro customizado (`meta.filter`, que mantém `auto`).
    if (node.filterFn == null && node.meta?.filter == null) {
      next = { ...next, filterFn: "includesText" as const };
    }
    if (node.size == null) {
      const size = parseColumnWidth(node.meta?.width);
      if (size !== undefined) next = { ...next, size };
    }
    return next;
  });
}

/**
 * Hook da tabela: features pré-bound + defaults do stUi.
 * - `sortDescFirst: false` (1º clique sempre asc — UX atual)
 * - `meta.sum` injeta agregação de soma
 * - colunas sem `filterFn` usam `includesText` (contém, sem acento/caixa)
 * - `globalFilterFn` padrão: `includesText`
 * - `meta.pinned` vira `initialState.columnPinning`
 * - sem `getRowId`, `row.id` é o índice (exigir `getRowId` no componente)
 */
export function useStTable<Row extends RowData>(
  options: UseStTableOptions<Row>,
) {
  const columns = useMemo(
    () => withColumnDefaults(options.columns),
    [options.columns],
  );
  const columnPinning = getInitialColumnPinning(
    options.columns,
    options.initialState?.columnPinning,
  );
  const initialState = {
    ...options.initialState,
    ...(columnPinning ? { columnPinning } : {}),
    pagination: {
      pageIndex: 0,
      pageSize: Number.POSITIVE_INFINITY,
      ...options.initialState?.pagination,
    },
  };
  return useAppTable({
    sortDescFirst: false,
    // Atualiza a largura durante o arraste (o default do TanStack é "onEnd").
    // Pode ser sobrescrito por `options.columnResizeMode`.
    columnResizeMode: "onChange",
    globalFilterFn: "includesText",
    ...options,
    initialState,
    columns,
  });
}
